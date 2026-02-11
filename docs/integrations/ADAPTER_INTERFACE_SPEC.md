# Adapter Interface Specification

> Architectural spec for Atomik Bot's system adapter pattern. Each external system (Freshdesk, Epicor, FedEx) implements the same generic interface so the orchestration layer doesn't care which backend it's talking to.

## Design Principles

1. **Uniform interface** — Every adapter exposes the same CRUD + webhook methods
2. **Adapter isolation** — Auth, rate limiting, and error mapping live inside the adapter
3. **Typed payloads** — Domain objects (Order, Contact, Shipment) are defined once and mapped at the adapter boundary
4. **Retry built-in** — Each adapter handles transient failures internally with exponential backoff
5. **Observable** — Every call emits structured logs with correlation IDs for tracing through the pipeline

---

## Core Interface

```typescript
/**
 * Every system adapter implements this interface.
 * T = the domain entity type (e.g., Order, Contact, Shipment)
 */
interface SystemAdapter<T> {
  /** System identifier for logging/routing */
  readonly systemId: 'freshdesk' | 'epicor' | 'fedex';

  /** Initialize connection, validate credentials */
  connect(): Promise<void>;

  /** Create a new entity. Returns the created entity with system-assigned ID. */
  create(data: Omit<T, 'id'>): Promise<T>;

  /** Read a single entity by ID */
  read(id: string): Promise<T | null>;

  /** Update an existing entity. Partial update supported. */
  update(id: string, data: Partial<T>): Promise<T>;

  /** List entities with filtering and pagination */
  list(query: ListQuery): Promise<ListResult<T>>;

  /** Delete/archive an entity */
  delete(id: string): Promise<void>;

  /** Register a webhook handler for real-time events */
  onWebhook(event: string, handler: WebhookHandler<T>): void;

  /** Health check — can we reach the external system? */
  healthCheck(): Promise<HealthStatus>;
}

interface ListQuery {
  filters?: Record<string, string | number | boolean>;
  page?: number;
  perPage?: number;        // default 30, max varies by system
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  updatedSince?: Date;     // incremental sync support
}

interface ListResult<T> {
  data: T[];
  total: number;
  page: number;
  perPage: number;
  hasMore: boolean;
}

interface WebhookHandler<T> {
  (event: WebhookEvent<T>): Promise<void>;
}

interface WebhookEvent<T> {
  eventType: string;       // e.g., 'ticket.updated', 'order.created'
  timestamp: Date;
  systemId: string;
  payload: T;
  raw: unknown;            // original payload for debugging
}

interface HealthStatus {
  healthy: boolean;
  latencyMs: number;
  message?: string;
  checkedAt: Date;
}
```

---

## Domain Types

These are the canonical types used across the pipeline. Each adapter maps to/from these.

```typescript
/** A sales rep's order request, created from chat input */
interface Order {
  id: string;
  externalIds: {
    freshdeskTicketId?: number;
    epicorOrderNum?: number;
    fedexTrackingNumber?: string;
  };
  rep: RepProfile;
  customer: {
    name: string;
    hospitalName: string;
    shippingAddress: Address;
  };
  lineItems: LineItem[];
  priority: 'standard' | 'rush' | 'emergency';
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

type OrderStatus =
  | 'pending_review'      // Freshdesk ticket created, awaiting approval
  | 'approved'            // Approved, ready to push to Epicor
  | 'in_epicor'           // Epicor sales order created
  | 'shipped'             // FedEx label generated, picked up
  | 'delivered'           // FedEx confirms delivery
  | 'returned'            // Return label used
  | 'cancelled';

interface LineItem {
  sku: string;
  description: string;
  quantity: number;
  lotNumber?: string;       // required for surgical devices (FDA traceability)
  serialNumber?: string;    // for implantable devices
  unitPrice?: number;       // populated from Epicor price list
}

interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;          // ISO 3166-1 alpha-2
  contactName: string;
  contactPhone: string;
  isHospital: boolean;
  deliveryInstructions?: string;  // "Dock 3, loading bay B"
}

interface RepProfile {
  id: string;
  phone: string;            // WhatsApp/SMS number, primary identifier
  name: string;
  email: string;
  territory: string;
  freshdeskContactId?: number;
  epicorCustomerId?: string;
}
```

---

## Adapter Implementations

### Freshdesk Adapter

Maps Order ↔ Freshdesk Ticket. See [FRESHDESK_INTEGRATION.md](./FRESHDESK_INTEGRATION.md).

```typescript
class FreshdeskAdapter implements SystemAdapter<Order> {
  readonly systemId = 'freshdesk';

  private apiKey: string;
  private domain: string;   // e.g., "atomik.freshdesk.com"
  private baseUrl: string;

  constructor(config: { apiKey: string; domain: string }) {
    this.apiKey = config.apiKey;
    this.domain = config.domain;
    this.baseUrl = `https://${config.domain}/api/v2`;
  }

  async connect(): Promise<void> {
    // Validate API key by hitting /api/v2/settings/helpdesk
    const res = await this.get('/settings/helpdesk');
    if (!res.ok) throw new AdapterError('freshdesk', 'Invalid API key');
  }

  async create(data: Omit<Order, 'id'>): Promise<Order> {
    const ticket = this.mapOrderToTicket(data);
    const res = await this.post('/tickets', ticket);
    return this.mapTicketToOrder(res);
  }

  async read(id: string): Promise<Order | null> {
    const res = await this.get(`/tickets/${id}?include=conversations`);
    if (res.status === 404) return null;
    return this.mapTicketToOrder(res);
  }

  async update(id: string, data: Partial<Order>): Promise<Order> {
    const ticket = this.mapPartialOrderToTicket(data);
    const res = await this.put(`/tickets/${id}`, ticket);
    return this.mapTicketToOrder(res);
  }

  async list(query: ListQuery): Promise<ListResult<Order>> {
    // Freshdesk uses page-based pagination, max 100 per page
    const params = new URLSearchParams({
      page: String(query.page ?? 1),
      per_page: String(Math.min(query.perPage ?? 30, 100)),
    });
    if (query.updatedSince) {
      params.set('updated_since', query.updatedSince.toISOString());
    }
    const res = await this.get(`/tickets?${params}`);
    return {
      data: res.body.map(this.mapTicketToOrder),
      total: parseInt(res.headers['x-freshdesk-total'] ?? '0'),
      page: query.page ?? 1,
      perPage: query.perPage ?? 30,
      hasMore: res.body.length === (query.perPage ?? 30),
    };
  }

  // Mapping: Order → Freshdesk Ticket
  private mapOrderToTicket(order: Omit<Order, 'id'>): FreshdeskTicket {
    return {
      subject: `Order: ${order.lineItems.map(l => l.sku).join(', ')}`,
      description: this.buildTicketDescription(order),
      email: order.rep.email,
      priority: order.priority === 'emergency' ? 4 : order.priority === 'rush' ? 3 : 2,
      status: 2, // Open
      type: 'Order',
      custom_fields: {
        cf_hospital_name: order.customer.hospitalName,
        cf_device_skus: order.lineItems.map(l => l.sku).join(';'),
        cf_lot_numbers: order.lineItems.map(l => l.lotNumber ?? '').join(';'),
        cf_shipping_priority: order.priority,
        cf_epicor_order_num: null,
        cf_fedex_tracking: null,
      },
    };
  }
}
```

### Epicor Adapter

Maps Order ↔ Epicor Sales Order. See [EPICOR_INTEGRATION.md](./EPICOR_INTEGRATION.md).

```typescript
class EpicorAdapter implements SystemAdapter<Order> {
  readonly systemId = 'epicor';

  private baseUrl: string;
  private apiKey: string;
  private company: string;

  constructor(config: { baseUrl: string; apiKey: string; company: string }) {
    this.baseUrl = `${config.baseUrl}/api/v2/odata/${config.company}`;
    this.apiKey = config.apiKey;
    this.company = config.company;
  }

  async create(data: Omit<Order, 'id'>): Promise<Order> {
    // Step 1: Ensure customer exists (or create)
    const custNum = await this.ensureCustomer(data.customer);

    // Step 2: Create sales order header
    const orderHeader = await this.post('/Erp.BO.SalesOrderSvc/SalesOrders', {
      Company: this.company,
      CustNum: custNum,
      OrderDate: new Date().toISOString(),
      NeedByDate: this.calcNeedByDate(data.priority),
      ShipToNum: '',
      PONum: data.externalIds.freshdeskTicketId?.toString(),
    });

    // Step 3: Add line items
    for (const item of data.lineItems) {
      await this.post('/Erp.BO.SalesOrderSvc/OrderDtls', {
        Company: this.company,
        OrderNum: orderHeader.OrderNum,
        PartNum: item.sku,
        OrderQty: item.quantity,
        LotNum: item.lotNumber ?? '',
        SerialNumber: item.serialNumber ?? '',
      });
    }

    return this.mapSalesOrderToOrder(orderHeader, data);
  }

  private async ensureCustomer(customer: Order['customer']): Promise<number> {
    // Search by name first to avoid duplicates
    const existing = await this.get(
      `/Erp.BO.CustomerSvc/Customers?$filter=Name eq '${customer.name}'`
    );
    if (existing.value.length > 0) return existing.value[0].CustNum;

    // Create new customer
    const created = await this.post('/Erp.BO.CustomerSvc/Customers', {
      Company: this.company,
      Name: customer.name,
      Address1: customer.shippingAddress.line1,
      City: customer.shippingAddress.city,
      State: customer.shippingAddress.state,
      Zip: customer.shippingAddress.postalCode,
      Country: customer.shippingAddress.country,
    });
    return created.CustNum;
  }
}
```

### FedEx Adapter

Maps Order → FedEx Shipment. See [FEDEX_INTEGRATION.md](./FEDEX_INTEGRATION.md).

```typescript
class FedExAdapter implements SystemAdapter<Shipment> {
  readonly systemId = 'fedex';

  private clientId: string;
  private clientSecret: string;
  private accountNumber: string;
  private accessToken: string | null = null;
  private tokenExpiresAt: Date | null = null;
  private baseUrl = 'https://apis.fedex.com';  // production

  async connect(): Promise<void> {
    await this.authenticate();
  }

  private async authenticate(): Promise<void> {
    const res = await fetch(`${this.baseUrl}/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: this.clientId,
        client_secret: this.clientSecret,
      }),
    });
    const data = await res.json();
    this.accessToken = data.access_token;
    this.tokenExpiresAt = new Date(Date.now() + data.expires_in * 1000);
  }

  async create(order: Omit<Order, 'id'>): Promise<Shipment> {
    await this.ensureToken();

    const shipment = {
      requestedShipment: {
        shipper: this.buildShipperContact(),
        recipients: [{
          address: {
            streetLines: [order.customer.shippingAddress.line1],
            city: order.customer.shippingAddress.city,
            stateOrProvinceCode: order.customer.shippingAddress.state,
            postalCode: order.customer.shippingAddress.postalCode,
            countryCode: order.customer.shippingAddress.country,
          },
          contact: {
            personName: order.customer.shippingAddress.contactName,
            phoneNumber: order.customer.shippingAddress.contactPhone,
          },
        }],
        serviceType: this.mapPriorityToService(order.priority),
        packagingType: 'YOUR_PACKAGING',
        labelSpecification: {
          labelFormatType: 'COMMON2D',
          imageType: 'PDF',
          labelStockType: 'PAPER_4X6',
        },
        requestedPackageLineItems: order.lineItems.map(item => ({
          weight: { units: 'LB', value: 5 },  // TODO: get from Epicor parts
          dimensions: { length: 12, width: 10, height: 6, units: 'IN' },
        })),
        shippingChargesPayment: {
          paymentType: 'SENDER',
          payor: { responsibleParty: { accountNumber: { value: this.accountNumber } } },
        },
      },
      accountNumber: { value: this.accountNumber },
    };

    const res = await this.post('/ship/v1/shipments', shipment);
    return this.mapResponse(res);
  }

  private mapPriorityToService(priority: Order['priority']): string {
    switch (priority) {
      case 'emergency': return 'PRIORITY_OVERNIGHT';
      case 'rush':      return 'FEDEX_2_DAY';
      case 'standard':  return 'FEDEX_GROUND';
    }
  }
}
```

---

## Pipeline Orchestration

The adapters are composed by an orchestrator that drives the full order lifecycle:

```
Rep texts "order" → Chat Parser → Orchestrator
                                      │
                    ┌─────────────────┼──────────────────┐
                    ▼                 ▼                   ▼
              FreshdeskAdapter   EpicorAdapter      FedExAdapter
              (create ticket)   (create SO)        (create label)
                    │                 │                   │
                    └─────────────────┼──────────────────┘
                                      ▼
                              Status update → Rep via chat
```

```typescript
class OrderOrchestrator {
  constructor(
    private freshdesk: FreshdeskAdapter,
    private epicor: EpicorAdapter,
    private fedex: FedExAdapter,
  ) {}

  async processOrder(order: Omit<Order, 'id'>): Promise<Order> {
    // 1. Create Freshdesk ticket (audit trail)
    const ticket = await this.freshdesk.create(order);

    // 2. Create Epicor sales order
    const salesOrder = await this.epicor.create({
      ...order,
      externalIds: { freshdeskTicketId: ticket.externalIds.freshdeskTicketId },
    });

    // 3. Generate FedEx shipping label
    const shipment = await this.fedex.create({
      ...order,
      externalIds: {
        ...salesOrder.externalIds,
        epicorOrderNum: salesOrder.externalIds.epicorOrderNum,
      },
    });

    // 4. Update Freshdesk ticket with tracking info
    await this.freshdesk.update(ticket.id, {
      externalIds: {
        ...ticket.externalIds,
        epicorOrderNum: salesOrder.externalIds.epicorOrderNum,
        fedexTrackingNumber: shipment.externalIds.fedexTrackingNumber,
      },
    });

    return { ...order, id: ticket.id, externalIds: shipment.externalIds };
  }
}
```

---

## Error Handling Pattern

Each adapter wraps errors into a consistent `AdapterError`:

```typescript
class AdapterError extends Error {
  constructor(
    public systemId: string,
    public message: string,
    public statusCode?: number,
    public retryable: boolean = false,
    public raw?: unknown,
  ) {
    super(`[${systemId}] ${message}`);
  }
}

// Rate limit handling (built into base adapter class)
abstract class BaseAdapter {
  protected async withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (err) {
        if (err instanceof AdapterError && err.retryable && attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 1000 + Math.random() * 500;
          await new Promise(r => setTimeout(r, delay));
          continue;
        }
        throw err;
      }
    }
    throw new Error('unreachable');
  }
}
```

---

## Configuration

Adapter configs are loaded from environment variables. Each customer deployment gets their own set:

```bash
# Freshdesk
FRESHDESK_DOMAIN=acme.freshdesk.com
FRESHDESK_API_KEY=your-api-key

# Epicor Kinetic
EPICOR_BASE_URL=https://acme.epicorsaas.com
EPICOR_API_KEY=your-api-key
EPICOR_COMPANY=ACME
EPICOR_SITE=MfgSys
EPICOR_SERVICE=Erp.BO.SalesOrderSvc

# FedEx
FEDEX_CLIENT_ID=your-client-id
FEDEX_CLIENT_SECRET=your-client-secret
FEDEX_ACCOUNT_NUMBER=your-account-number
FEDEX_ENV=production  # or 'sandbox'
```

---

## Testing Strategy

1. **Unit tests** — Mock HTTP layer, verify mapping logic (Order ↔ system-specific payloads)
2. **Integration tests** — Hit sandbox APIs (Freshdesk trial, Epicor pilot, FedEx sandbox at `apis-sandbox.fedex.com`)
3. **Contract tests** — Validate that our expected request/response shapes still match the live APIs
4. **Pipeline tests** — End-to-end: text message → ticket → sales order → shipping label → status update
