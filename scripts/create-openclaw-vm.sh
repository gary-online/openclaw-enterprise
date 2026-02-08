#!/bin/bash
set -euo pipefail

# Clean up existing VM if it exists
sudo virsh destroy openclaw-vm 2>/dev/null || true
sudo virsh undefine openclaw-vm 2>/dev/null || true

# Create new VM with VNC
sudo virt-install \
--name openclaw-vm \
--ram 4096 \
--vcpus 2 \
--disk path=/var/lib/libvirt/images/openclaw-vm.qcow2,format=qcow2,size=20 \
--os-variant ubuntu22.04 \
--network network=default \
--cdrom /var/lib/libvirt/images/ubuntu-22.04.5-live-server-amd64.iso \
--noautoconsole

echo ""
echo "VM created! Now run: virt-manager"
echo "Or connect with: virt-viewer openclaw-vm"
