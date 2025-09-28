"""
Tests for ARC-3 metadata helper functions.
"""

import pytest
import json
from datetime import datetime
import sys
import os

# Add contracts directory to path so we can import arc3 module
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'contracts'))

from arc3 import (
    create_arc3_metadata,
    create_receipt_metadata,
    validate_arc3_metadata,
    metadata_to_json
)


class TestARC3Helpers:
    """Test cases for ARC-3 metadata helper functions."""

    def test_basic_arc3_metadata_creation(self):
        """Test basic ARC-3 metadata creation."""
        metadata = create_arc3_metadata(
            name="Test NFT",
            description="A test NFT for Loopay"
        )

        assert metadata["name"] == "Test NFT"
        assert metadata["description"] == "A test NFT for Loopay"
        assert validate_arc3_metadata(metadata)

    def test_arc3_metadata_with_attributes(self):
        """Test ARC-3 metadata creation with attributes."""
        attributes = [
            {
                "trait_type": "Color",
                "value": "Blue"
            },
            {
                "trait_type": "Size",
                "value": 10,
                "display_type": "number"
            }
        ]

        metadata = create_arc3_metadata(
            name="Test NFT with Attributes",
            description="Testing attributes",
            attributes=attributes
        )

        assert metadata["attributes"] == attributes
        assert len(metadata["attributes"]) == 2
        assert validate_arc3_metadata(metadata)

    def test_receipt_metadata_creation(self):
        """Test receipt-specific metadata creation."""
        receipt_metadata = create_receipt_metadata(
            receipt_id=1,
            provider_name="Netflix",
            amount=15.99,
            asset_name="USD",
            payer_address="ABCD1234567890",
            payment_txid="TXN123456",
            timestamp="2024-01-15T10:30:00Z",
            savings_amount=1.60
        )

        assert receipt_metadata["name"] == "Loopay Receipt #1"
        assert "Netflix" in receipt_metadata["description"]
        assert receipt_metadata["properties"]["receipt_id"] == 1
        assert receipt_metadata["properties"]["provider"] == "Netflix"
        assert receipt_metadata["properties"]["amount"] == 15.99
        assert receipt_metadata["properties"]["savings_amount"] == 1.60
        assert validate_arc3_metadata(receipt_metadata)

    def test_receipt_metadata_attributes(self):
        """Test that receipt metadata has correct attributes."""
        receipt_metadata = create_receipt_metadata(
            receipt_id=2,
            provider_name="Spotify",
            amount=9.99,
            asset_name="ALGO",
            payer_address="XYZT9876543210",
            payment_txid="SPOTIFY_TXN",
            timestamp="2024-01-16T14:45:00Z",
            savings_amount=2.00
        )

        attributes = receipt_metadata["attributes"]
        assert len(attributes) == 5  # Provider, Amount, Asset, Payment Date, Savings Amount

        # Check specific attributes
        provider_attr = next(attr for attr in attributes if attr["trait_type"] == "Provider")
        assert provider_attr["value"] == "Spotify"

        amount_attr = next(attr for attr in attributes if attr["trait_type"] == "Amount")
        assert amount_attr["value"] == 9.99
        assert amount_attr["display_type"] == "number"

        savings_attr = next(attr for attr in attributes if attr["trait_type"] == "Savings Amount")
        assert savings_attr["value"] == 2.00

    def test_receipt_metadata_without_savings(self):
        """Test receipt metadata when no savings amount is provided."""
        receipt_metadata = create_receipt_metadata(
            receipt_id=3,
            provider_name="ElectricityCo",
            amount=85.50,
            asset_name="USD",
            payer_address="PROVIDER123",
            payment_txid="ELECTRIC_TXN",
            timestamp="2024-01-17T09:15:00Z"
            # No savings_amount parameter
        )

        assert receipt_metadata["properties"]["savings_amount"] == 0.0
        assert receipt_metadata["properties"]["net_payment"] == 85.50

        # Should still have savings amount attribute, but with 0 value
        attributes = receipt_metadata["attributes"]
        savings_attr = next(attr for attr in attributes if attr["trait_type"] == "Savings Amount")
        assert savings_attr["value"] == 0.0

    def test_metadata_validation(self):
        """Test metadata validation function."""
        # Valid metadata
        valid_metadata = {
            "name": "Valid NFT",
            "description": "This is valid",
            "image": "ipfs://QmValidHash",
            "attributes": []
        }
        assert validate_arc3_metadata(valid_metadata)

        # Invalid metadata - missing name
        invalid_metadata_no_name = {
            "description": "Missing name"
        }
        assert not validate_arc3_metadata(invalid_metadata_no_name)

        # Invalid metadata - wrong type for name
        invalid_metadata_wrong_type = {
            "name": 123,  # Should be string
            "description": "Name is not a string"
        }
        assert not validate_arc3_metadata(invalid_metadata_wrong_type)

        # Invalid metadata - wrong type for attributes
        invalid_metadata_wrong_attributes = {
            "name": "Test",
            "attributes": "should be array"  # Should be array
        }
        assert not validate_arc3_metadata(invalid_metadata_wrong_attributes)

    def test_metadata_json_serialization(self):
        """Test that metadata can be serialized to JSON."""
        metadata = create_receipt_metadata(
            receipt_id=4,
            provider_name="WaterWorks",
            amount=45.25,
            asset_name="USDT",
            payer_address="WATER123",
            payment_txid="WATER_TXN",
            timestamp="2024-01-18T11:30:00Z",
            savings_amount=4.50
        )

        json_str = metadata_to_json(metadata)
        assert isinstance(json_str, str)

        # Should be able to parse back to dict
        parsed_metadata = json.loads(json_str)
        assert parsed_metadata["name"] == "Loopay Receipt #4"
        assert parsed_metadata["properties"]["provider"] == "WaterWorks"

    def test_metadata_with_all_optional_fields(self):
        """Test metadata creation with all optional fields."""
        properties = {
            "custom_field_1": "value1",
            "custom_field_2": 42,
            "custom_field_3": ["array", "of", "values"]
        }

        metadata = create_arc3_metadata(
            name="Complete NFT",
            description="NFT with all fields",
            image="ipfs://QmImageHash",
            external_url="https://example.com/nft/1",
            attributes=[
                {
                    "trait_type": "Rarity",
                    "value": "Legendary"
                }
            ],
            properties=properties
        )

        assert metadata["name"] == "Complete NFT"
        assert metadata["description"] == "NFT with all fields"
        assert metadata["image"] == "ipfs://QmImageHash"
        assert metadata["external_url"] == "https://example.com/nft/1"
        assert len(metadata["attributes"]) == 1
        assert metadata["properties"] == properties
        assert validate_arc3_metadata(metadata)

    def test_edge_cases(self):
        """Test edge cases and boundary conditions."""
        # Very long name
        long_name = "A" * 1000
        metadata = create_arc3_metadata(name=long_name)
        assert metadata["name"] == long_name
        assert validate_arc3_metadata(metadata)

        # Empty attributes array
        metadata_empty_attrs = create_arc3_metadata(
            name="Test",
            attributes=[]
        )
        assert metadata_empty_attrs["attributes"] == []
        assert validate_arc3_metadata(metadata_empty_attrs)

        # Large receipt ID
        large_receipt = create_receipt_metadata(
            receipt_id=999999,
            provider_name="Provider",
            amount=0.01,  # Very small amount
            asset_name="ASA",
            payer_address="A" * 58,  # Maximum Algorand address length
            payment_txid="TX" + "X" * 100,  # Long transaction ID
            timestamp="2024-12-31T23:59:59Z"
        )
        assert large_receipt["properties"]["receipt_id"] == 999999
        assert validate_arc3_metadata(large_receipt)


if __name__ == "__main__":
    pytest.main([__file__])