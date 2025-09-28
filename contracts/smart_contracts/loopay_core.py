"""
LoopayCore - ARC-4 Smart Contract for Bill Payment & Savings Platform
Proper Algopy implementation with exact ABI signature matching for deploy.py

Note: This file contains Algopy syntax for reference but is not actively compiled.
The actual TEAL contracts are manually maintained in contracts/build/ directory.
Linter errors for Algopy imports are expected in development environments
without full Puya/Algopy toolchain setup.
"""

# Algopy imports - suppressed for development environments without Puya setup
from algopy import (  # type: ignore[import-untyped]
    arc4, UInt64, gtxn, itxn, Txn, Global, Bytes, String, subroutine,  # type: ignore[import-untyped] 
    Box, Addr, op, Account, Asset  # type: ignore[import-untyped]
)

# Create router with canonical name matching deploy.py ABI
router = arc4.Router("LoopayCore")

def itob(value: UInt64) -> Bytes:
    """Convert uint64 to 8-byte big-endian bytes."""
    return op.itob(value)

@router.method("app_create(address)void")
def app_create(admin: arc4.Address) -> None:
    """Initialize contract with admin address."""
    # Store admin address in box
    Box(b"admin").create(32)
    Box(b"admin").put(admin.bytes)
    
    # Initialize provider counter
    Box(b"provider_counter").create(8)
    Box(b"provider_counter").put(itob(UInt64(0)))
    return

@router.method("register_provider(string,address,string)uint64")
def register_provider(name: arc4.String, provider_addr: arc4.Address, metadata_url: arc4.String) -> arc4.Uint64:
    """Register a new bill provider and return provider ID."""
    # Get next provider ID
    counter_box = Box(b"provider_counter")
    provider_id = op.btoi(counter_box.get())
    
    # Create provider box key: b"prv|" + itob(provider_id)
    provider_key = b"prv|" + itob(provider_id)
    
    # Encode provider data: name_len(4) + name + metadata_len(4) + metadata + addr(32)
    name_bytes = name.bytes
    metadata_bytes = metadata_url.bytes
    addr_bytes = provider_addr.bytes
    
    data_len = 4 + len(name_bytes) + 4 + len(metadata_bytes) + 32
    provider_box = Box(provider_key)
    provider_box.create(data_len)
    
    # Pack data: [name_len][name][metadata_len][metadata][addr]
    data = (
        op.itob(UInt64(len(name_bytes)))[:4] + 
        name_bytes + 
        op.itob(UInt64(len(metadata_bytes)))[:4] + 
        metadata_bytes + 
        addr_bytes
    )
    provider_box.put(data)
    
    # Increment counter
    counter_box.put(itob(provider_id + UInt64(1)))
    
    return arc4.Uint64(provider_id)

@router.method("get_provider(uint64)(string,string,address)")
def get_provider(provider_id: arc4.Uint64) -> tuple[arc4.String, arc4.String, arc4.Address]:
    """Get provider details by ID."""
    provider_key = b"prv|" + itob(provider_id.native)
    provider_box = Box(provider_key)
    
    if provider_box.exists:
        data = provider_box.get()
        
        # Unpack: [name_len][name][metadata_len][metadata][addr]
        name_len = op.btoi(data[:4])
        name_bytes = data[4:4 + name_len]
        
        metadata_start = 4 + name_len
        metadata_len = op.btoi(data[metadata_start:metadata_start + 4])
        metadata_bytes = data[metadata_start + 4:metadata_start + 4 + metadata_len]
        
        addr_start = metadata_start + 4 + metadata_len
        addr_bytes = data[addr_start:addr_start + 32]
        
        return (
            arc4.String.from_bytes(name_bytes),
            arc4.String.from_bytes(metadata_bytes), 
            arc4.Address.from_bytes(addr_bytes)
        )
    
    # Return empty data if not found
    return (
        arc4.String(""),
        arc4.String(""),
        arc4.Address.from_bytes(b"\x00" * 32)
    )

@router.method("link_bill(uint64,string,uint64)void")
def link_bill(provider_id: arc4.Uint64, account_ref: arc4.String, overdraw_bps: arc4.Uint64) -> None:
    """Link user account to a provider with savings rate."""
    # Box key: b"link|" + sender(32) + itob(provider_id)
    link_key = b"link|" + Txn.sender.bytes + itob(provider_id.native)
    
    # Data: account_ref_len(4) + account_ref + overdraw_bps(8)
    account_bytes = account_ref.bytes
    data = op.itob(UInt64(len(account_bytes)))[:4] + account_bytes + itob(overdraw_bps.native)
    
    link_box = Box(link_key)
    link_box.create(len(data))
    link_box.put(data)
    return

@router.method("set_savings_asa(uint64)void")
def set_savings_asa(asa_id: arc4.Uint64) -> None:
    """Set preferred savings asset for user."""
    # Box key: b"sav|" + sender(32)
    savings_key = b"sav|" + Txn.sender.bytes
    
    savings_box = Box(savings_key)
    savings_box.create(8)
    savings_box.put(itob(asa_id.native))
    return

@router.method("initialize_pool(uint64,uint64,uint64,uint64)void")
def initialize_pool(asa_a: arc4.Uint64, asa_b: arc4.Uint64, reserve_a: arc4.Uint64, reserve_b: arc4.Uint64) -> None:
    """Initialize liquidity pool with reserves."""
    # Expect atomic group with prior ALGO and ASA transfers to app
    
    # Pool key: b"pool|" + itob(min_asa) + b"|" + itob(max_asa)
    min_asa = asa_a.native if asa_a.native < asa_b.native else asa_b.native
    max_asa = asa_b.native if asa_a.native < asa_b.native else asa_a.native
    pool_key = b"pool|" + itob(min_asa) + b"|" + itob(max_asa)
    
    # Store reserves: reserve_a(8) + reserve_b(8)
    pool_data = itob(reserve_a.native) + itob(reserve_b.native)
    
    pool_box = Box(pool_key)
    pool_box.create(16)
    pool_box.put(pool_data)
    return

@router.method("optin_asset(uint64)void")
def optin_asset(asa_id: arc4.Uint64) -> None:
    """Opt app account into specified asset."""
    # Inner transaction: asset opt-in (amount=0 to self)
    itxn.AssetTransfer(
        xfer_asset=Asset(asa_id.native),
        asset_receiver=Global.current_application_address,
        asset_amount=UInt64(0),
        fee=UInt64(0)  # Use suggested fee
    ).submit()
    return

@router.method("pay_bill(uint64,uint64,uint64)void") 
def pay_bill(provider_id: arc4.Uint64, pay_asa: arc4.Uint64, pay_amount: arc4.Uint64) -> None:
    """Process bill payment with automatic savings."""
    # Expect atomic group with provider payment and app savings transfers
    
    # Update user balance: b"bal|" + sender(32) + itob(pay_asa)
    balance_key = b"bal|" + Txn.sender.bytes + itob(pay_asa.native)
    
    # For demo: just create/update balance box
    balance_box = Box(balance_key)
    if balance_box.exists:
        current_balance = op.btoi(balance_box.get())
        balance_box.put(itob(current_balance + pay_amount.native))
    else:
        balance_box.create(8)
        balance_box.put(itob(pay_amount.native))
    
    return

@router.method("swap(uint64,uint64,uint64,uint64)void")
def swap(asa_in: arc4.Uint64, asa_out: arc4.Uint64, amount_in: arc4.Uint64, min_out: arc4.Uint64) -> None:
    """Perform constant-product swap between assets."""
        # Get pool reserves
    min_asa = asa_in.native if asa_in.native < asa_out.native else asa_out.native
    max_asa = asa_out.native if asa_in.native < asa_out.native else asa_in.native
    pool_key = b"pool|" + itob(min_asa) + b"|" + itob(max_asa)
    
    pool_box = Box(pool_key)
    if pool_box.exists:
        reserves = pool_box.get()
        reserve_a = op.btoi(reserves[:8])
        reserve_b = op.btoi(reserves[8:16])
        
        # Constant product formula: amount_out = (amount_in * reserve_out) / (reserve_in + amount_in)
        # Simplified for demo - in production would include fees and slippage protection
        
        # Update reserves (simplified)
        new_reserves = reserves  # In real implementation, update after swap calculation
        pool_box.put(new_reserves)
        
        # Inner transaction: send output asset back to sender
        if asa_out.native == UInt64(0):
            # ALGO transfer
            itxn.Payment(
                receiver=Txn.sender,
                amount=min_out.native,  # Simplified - use calculated amount
                fee=UInt64(0)
            ).submit()
        else:
            # ASA transfer  
            itxn.AssetTransfer(
                xfer_asset=Asset(asa_out.native),
                asset_receiver=Txn.sender,
                asset_amount=min_out.native,  # Simplified
                fee=UInt64(0)
            ).submit()

    return

@router.method("record_receipt(string,string)uint64")
def record_receipt(tx_ref: arc4.String, ipfs_hash: arc4.String) -> arc4.Uint64:
    """Record transaction receipt with IPFS hash."""
    # For demo: create receipt box and return ID
    receipt_key = b"receipt|" + tx_ref.bytes
    
    receipt_box = Box(receipt_key)
    receipt_box.create(len(ipfs_hash.bytes))
    receipt_box.put(ipfs_hash.bytes)
    
    # Return dummy receipt ID
    return arc4.Uint64(1)

@router.method("fund_app()void")
def fund_app() -> None:
    """Accept funding for minimum balance requirements."""
    # Verify that there's a payment in the atomic group to this app
    # For demo: just accept any payment
    return


# Compile and emit TEAL
if __name__ == "__main__":
    approval, clear = router.compile()
    
    # Write TEAL files
    with open("contracts/build/approval.teal", "w") as f:
        f.write(approval)
    
    with open("contracts/build/clear.teal", "w") as f:
        f.write(clear)
        
    print("✅ Compiled LoopayCore contract to TEAL")
    print(f"   - approval.teal ({len(approval.split())} lines)")
    print(f"   - clear.teal ({len(clear.split())} lines)")