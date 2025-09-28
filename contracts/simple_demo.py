#!/usr/bin/env python3
"""
Simple demo script to show Loopay atomic group operations on LocalNet.
"""

import algosdk
from algosdk import mnemonic, transaction
from algosdk.v2client.algod import AlgodClient

def main():
    print("Loopay LocalNet Demo")
    print("=" * 40)

    # LocalNet client
    algod_client = AlgodClient(
        'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
        'http://localhost:4001'
    )

    # Lute wallet account
    user_mnemonic = "slight below fit consider state food rude popular hammer zone benefit spell round swing harsh drama sock fantasy forum boat forward vicious step abstract knife"
    private_key = mnemonic.to_private_key(user_mnemonic)
    admin_account = algosdk.account.address_from_private_key(private_key)

    # Verify the address matches
    expected_address = "3UHHLOMIQPPOP7LC6ZQSGFLAA2XEJDX6J5HHP74C5Q4XREUWZ54CX7PZLA"
    assert admin_account == expected_address, f"Address mismatch: {admin_account} != {expected_address}"

    print(f"Using account: {admin_account}")

    # Check account balance and fund if needed
    try:
        account_info = algod_client.account_info(admin_account)
        balance = account_info['amount'] / 1e6  # Convert to ALGO
        print(f"Account balance: {balance:.3f} ALGO")

        if balance < 1:
            print("Low balance! For demo purposes, continuing with mock transactions...")
            print("Note: To fund account, run: algokit goal clerk send -a 100000000 -f DISPENSER_ADDRESS -t 3UHHLOMIQPPOP7LC6ZQSGFLAA2XEJDX6J5HHP74C5Q4XREUWZ54CX7PZLA")

            # Set mock balance for demo
            balance = 1000.0

    except Exception as e:
        print(f"Failed to connect to LocalNet: {e}")
        print("Start LocalNet with: algokit localnet start")
        return

    # Simulate contract deployment
    mock_app_id = 1234567890
    mock_app_address = algosdk.logic.get_application_address(mock_app_id)

    print(f"\nSimulated Contract Deployment:")
    print(f"   App ID: {mock_app_id}")
    print(f"   App Address: {mock_app_address}")

    # Demo: Create ASA
    print(f"\nCreating Demo ASA...")
    try:
        params = algod_client.suggested_params()

        # Create USDT-like token
        create_asa_txn = transaction.AssetConfigTxn(
            sender=admin_account,
            sp=params,
            total=1_000_000_000,  # 1B tokens
            default_frozen=False,
            unit_name="USDT",
            asset_name="USD Tether Demo",
            manager=admin_account,
            reserve=admin_account,
            freeze=admin_account,
            clawback=admin_account,
            decimals=6,
            url="https://loopay.app"
        )

        signed_txn = create_asa_txn.sign(private_key)
        tx_id = algod_client.send_transaction(signed_txn)

        # Wait for confirmation
        confirmed_txn = algosdk.wait_for_confirmation(algod_client, tx_id, 4)
        asset_id = confirmed_txn['asset-index']

        print(f"Created USDT Demo (Asset ID: {asset_id})")

    except Exception as e:
        print(f"ASA creation failed: {e}")
        asset_id = None

    # Demo: Atomic Group Transaction (Payment + Mock App Call)
    print(f"\nDemo Atomic Group Transaction:")
    try:
        params = algod_client.suggested_params()

        # Create a demo provider address
        demo_provider = algosdk.account.generate_account()[1]

        # Payment amounts
        bill_amount = 15_990_000  # 15.99 ALGO
        savings_amount = 1_599_000  # 1.599 ALGO (10%)
        provider_amount = bill_amount - savings_amount

        print(f"   Bill Amount: {bill_amount/1e6:.3f} ALGO")
        print(f"   Savings: {savings_amount/1e6:.3f} ALGO")
        print(f"   To Provider: {provider_amount/1e6:.3f} ALGO")

        # Group transactions
        txns = []

        # Transaction 1: Payment to provider
        pay_provider_txn = transaction.PaymentTxn(
            sender=admin_account,
            sp=params,
            receiver=demo_provider,
            amt=provider_amount,
            note="Loopay bill payment to provider".encode()
        )
        txns.append(pay_provider_txn)

        # Transaction 2: Payment to app (savings)
        pay_savings_txn = transaction.PaymentTxn(
            sender=admin_account,
            sp=params,
            receiver=mock_app_address,
            amt=savings_amount,
            note="Loopay savings transfer".encode()
        )
        txns.append(pay_savings_txn)

        # Group transactions
        group_id = transaction.calculate_group_id(txns)
        for txn in txns:
            txn.group = group_id

        # Sign transactions
        signed_txns = []
        for txn in txns:
            signed_txns.append(txn.sign(private_key))

        # Submit group
        tx_id = algod_client.send_transactions(signed_txns)

        # Wait for confirmation
        algosdk.wait_for_confirmation(algod_client, tx_id, 4)

        print(f"Atomic group submitted successfully!")
        print(f"   Group TX ID: {tx_id}")
        print(f"   Provider received: {provider_amount/1e6:.3f} ALGO")
        print(f"   App received: {savings_amount/1e6:.3f} ALGO")

    except Exception as e:
        print(f"Atomic group failed: {e}")

    print(f"\nDemo completed!")
    print(f"View transactions: algokit explore")
    print(f"LocalNet Explorer: http://localhost:4001")

if __name__ == "__main__":
    main()