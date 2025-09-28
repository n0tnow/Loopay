"""
Pytest configuration and fixtures for Loopay contract tests.
"""

import pytest
from algosdk import account, mnemonic
from algosdk.v2client.algod import AlgodClient
from algosdk.v2client.indexer import IndexerClient
from algokit_utils import ApplicationClient, get_algod_client, get_indexer_client
from algokit_utils.config import config


@pytest.fixture(scope="session")
def algod_client() -> AlgodClient:
    """Get Algod client for LocalNet."""
    return get_algod_client(
        config.AlgoClientConfig(
            server="http://localhost:4001",
            token="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
        )
    )


@pytest.fixture(scope="session")
def indexer_client() -> IndexerClient:
    """Get Indexer client for LocalNet."""
    return get_indexer_client(
        config.AlgoClientConfig(
            server="http://localhost:8980",
            token="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
        )
    )


@pytest.fixture(scope="session")
def creator_account():
    """Create a test account for contract deployment."""
    private_key, address = account.generate_account()
    return {
        "private_key": private_key,
        "address": address,
        "mnemonic": mnemonic.from_private_key(private_key)
    }


@pytest.fixture(scope="session")
def user_account():
    """Create a test account for user operations."""
    private_key, address = account.generate_account()
    return {
        "private_key": private_key,
        "address": address,
        "mnemonic": mnemonic.from_private_key(private_key)
    }


@pytest.fixture(scope="session")
def provider_account():
    """Create a test account to act as a bill provider."""
    private_key, address = account.generate_account()
    return {
        "private_key": private_key,
        "address": address,
        "mnemonic": mnemonic.from_private_key(private_key)
    }