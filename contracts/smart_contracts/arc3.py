"""
ARC-3 NFT metadata helpers for Loopay receipt NFTs.
Compliant with ARC-3 specification for NFT metadata.
"""

import json
import hashlib
import base64
from typing import Dict, Any, Optional, List


def create_arc3_metadata(
    name: str,
    description: str,
    image: str,
    properties: Optional[Dict[str, Any]] = None,
    image_mimetype: Optional[str] = None,
    image_integrity: Optional[str] = None,
    animation_url: Optional[str] = None,
    animation_url_mimetype: Optional[str] = None,
    animation_url_integrity: Optional[str] = None,
    external_url: Optional[str] = None,
    external_url_mimetype: Optional[str] = None,
    external_url_integrity: Optional[str] = None,
    attributes: Optional[List[Dict[str, Any]]] = None,
    localization: Optional[Dict[str, Any]] = None,
    extra: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Create ARC-3 compliant NFT metadata.

    Args:
        name: The name of the NFT
        description: Description of the NFT
        image: URI pointing to the image (IPFS, HTTP, etc.)
        properties: Custom properties specific to this NFT
        image_mimetype: MIME type of the image
        image_integrity: Integrity hash of the image
        animation_url: URI pointing to animation/video
        animation_url_mimetype: MIME type of animation
        animation_url_integrity: Integrity hash of animation
        external_url: URI pointing to external resource
        external_url_mimetype: MIME type of external resource
        external_url_integrity: Integrity hash of external resource
        attributes: Array of attributes (trait_type, value, display_type)
        localization: Localization information
        extra: Additional metadata fields

    Returns:
        ARC-3 compliant metadata dictionary
    """
    metadata = {
        "standard": "arc3",
        "name": name,
        "description": description,
        "image": image
    }

    # Add optional MIME type and integrity for image
    if image_mimetype:
        metadata["image_mimetype"] = image_mimetype
    if image_integrity:
        metadata["image_integrity"] = image_integrity

    # Add animation URL and related fields
    if animation_url:
        metadata["animation_url"] = animation_url
        if animation_url_mimetype:
            metadata["animation_url_mimetype"] = animation_url_mimetype
        if animation_url_integrity:
            metadata["animation_url_integrity"] = animation_url_integrity

    # Add external URL and related fields
    if external_url:
        metadata["external_url"] = external_url
        if external_url_mimetype:
            metadata["external_url_mimetype"] = external_url_mimetype
        if external_url_integrity:
            metadata["external_url_integrity"] = external_url_integrity

    # Add attributes array
    if attributes:
        metadata["attributes"] = attributes

    # Add localization
    if localization:
        metadata["localization"] = localization

    # Add custom properties
    if properties:
        metadata["properties"] = properties

    # Add any extra fields
    if extra:
        metadata.update(extra)

    return metadata


def create_receipt_metadata(
    receipt_id: str,
    transaction_hash: str,
    provider_name: str,
    payment_amount: float,
    payment_currency: str,
    savings_amount: float,
    timestamp: str,
    user_address: str,
    ipfs_image_hash: Optional[str] = None
) -> Dict[str, Any]:
    """
    Create ARC-3 metadata specifically for Loopay payment receipts.

    Args:
        receipt_id: Unique receipt identifier
        transaction_hash: Algorand transaction hash
        provider_name: Name of the service provider
        payment_amount: Amount paid to provider
        payment_currency: Currency of payment (ALGO, USDT, etc.)
        savings_amount: Amount saved
        timestamp: ISO timestamp of payment
        user_address: Algorand address of payer
        ipfs_image_hash: IPFS hash of receipt image

    Returns:
        ARC-3 compliant receipt metadata
    """

    # Generate receipt image URL if IPFS hash provided
    image_url = f"ipfs://{ipfs_image_hash}" if ipfs_image_hash else "https://loopay.app/receipt-placeholder.png"

    # Create properties specific to payment receipts
    properties = {
        "receipt_id": receipt_id,
        "transaction_hash": transaction_hash,
        "provider_name": provider_name,
        "payment_amount": payment_amount,
        "payment_currency": payment_currency,
        "savings_amount": savings_amount,
        "timestamp": timestamp,
        "user_address": user_address,
        "receipt_type": "payment",
        "platform": "loopay"
    }

    # Create attributes for display
    attributes = [
        {
            "trait_type": "Provider",
            "value": provider_name
        },
        {
            "trait_type": "Payment Amount",
            "value": payment_amount,
            "display_type": "number"
        },
        {
            "trait_type": "Currency",
            "value": payment_currency
        },
        {
            "trait_type": "Savings Amount",
            "value": savings_amount,
            "display_type": "number"
        },
        {
            "trait_type": "Date",
            "value": timestamp,
            "display_type": "date"
        },
        {
            "trait_type": "Receipt Type",
            "value": "Payment Receipt"
        }
    ]

    return create_arc3_metadata(
        name=f"Loopay Receipt #{receipt_id}",
        description=f"Payment receipt for {payment_amount} {payment_currency} to {provider_name} via Loopay. {savings_amount} {payment_currency} automatically saved.",
        image=image_url,
        properties=properties,
        attributes=attributes,
        external_url="https://loopay.app",
        image_mimetype="image/png" if ipfs_image_hash else None
    )


def validate_arc3_metadata(metadata: Dict[str, Any]) -> bool:
    """
    Validate that metadata conforms to ARC-3 specification.

    Args:
        metadata: Metadata dictionary to validate

    Returns:
        True if valid ARC-3 metadata, False otherwise
    """

    # Check required fields
    required_fields = ["standard", "name", "description", "image"]
    for field in required_fields:
        if field not in metadata:
            print(f"Missing required field: {field}")
            return False

    # Check standard field
    if metadata.get("standard") != "arc3":
        print(f"Invalid standard: expected 'arc3', got '{metadata.get('standard')}'")
        return False

    # Validate field types
    if not isinstance(metadata["name"], str):
        print("Name must be a string")
        return False

    if not isinstance(metadata["description"], str):
        print("Description must be a string")
        return False

    if not isinstance(metadata["image"], str):
        print("Image must be a string (URI)")
        return False

    # Validate optional MIME type fields
    mime_fields = ["image_mimetype", "animation_url_mimetype", "external_url_mimetype"]
    for field in mime_fields:
        if field in metadata and not isinstance(metadata[field], str):
            print(f"{field} must be a string")
            return False

    # Validate optional integrity fields
    integrity_fields = ["image_integrity", "animation_url_integrity", "external_url_integrity"]
    for field in integrity_fields:
        if field in metadata and not isinstance(metadata[field], str):
            print(f"{field} must be a string")
            return False

    # Validate attributes array if present
    if "attributes" in metadata:
        if not isinstance(metadata["attributes"], list):
            print("Attributes must be an array")
            return False

        for i, attr in enumerate(metadata["attributes"]):
            if not isinstance(attr, dict):
                print(f"Attribute {i} must be an object")
                return False

            if "trait_type" not in attr or "value" not in attr:
                print(f"Attribute {i} missing trait_type or value")
                return False

    # Validate properties if present
    if "properties" in metadata and not isinstance(metadata["properties"], dict):
        print("Properties must be an object")
        return False

    print("Metadata is valid ARC-3")
    return True


def calculate_metadata_hash(metadata: Dict[str, Any]) -> str:
    """
    Calculate SHA-256 hash of metadata for integrity verification.

    Args:
        metadata: ARC-3 metadata dictionary

    Returns:
        Base64 encoded SHA-256 hash
    """
    # Convert to canonical JSON (sorted keys, no whitespace)
    canonical_json = json.dumps(metadata, sort_keys=True, separators=(',', ':'))

    # Calculate SHA-256 hash
    hash_bytes = hashlib.sha256(canonical_json.encode('utf-8')).digest()

    # Return base64 encoded hash
    return base64.b64encode(hash_bytes).decode('ascii')


def create_receipt_nft_config(
    receipt_metadata: Dict[str, Any],
    creator_address: str,
    metadata_ipfs_url: str,
    total_supply: int = 1,
    decimals: int = 0,
    default_frozen: bool = False
) -> Dict[str, Any]:
    """
    Create ASA configuration for receipt NFT with ARC-3 compliant URL.

    Args:
        receipt_metadata: ARC-3 metadata for the receipt
        creator_address: Address creating the NFT
        metadata_ipfs_url: IPFS URL for the metadata JSON (e.g., "ipfs://QmHash")
        total_supply: Total supply (typically 1 for NFTs)
        decimals: Decimal places (typically 0 for NFTs)
        default_frozen: Whether assets are frozen by default

    Returns:
        ASA configuration dictionary
    """

    # Calculate metadata hash for integrity
    metadata_hash = calculate_metadata_hash(receipt_metadata)

    # Ensure URL ends with #arc3 for proper wallet/explorer compatibility
    arc3_url = metadata_ipfs_url
    if not arc3_url.endswith("#arc3"):
        arc3_url += "#arc3"

    # Create ASA configuration
    config = {
        "total": total_supply,
        "decimals": decimals,
        "default_frozen": default_frozen,
        "unit_name": f"RCPT{receipt_metadata['properties']['receipt_id'][:6]}",
        "asset_name": receipt_metadata["name"],
        "url": arc3_url,  # Points to metadata JSON, not image
        "metadata_hash": base64.b64decode(metadata_hash),
        "manager": creator_address,
        "reserve": creator_address,
        "freeze": creator_address,
        "clawback": creator_address
    }

    return config


def metadata_to_json(metadata: Dict[str, Any]) -> str:
    """
    Convert metadata dictionary to JSON string.

    Args:
        metadata: The metadata dictionary

    Returns:
        JSON string representation
    """
    return json.dumps(metadata, indent=2)


# Example usage and testing
if __name__ == "__main__":
    # Test receipt metadata creation
    test_receipt = create_receipt_metadata(
        receipt_id="RCP001",
        transaction_hash="ABCD1234567890EFGH",
        provider_name="Netflix Streaming",
        payment_amount=15.99,
        payment_currency="ALGO",
        savings_amount=1.60,
        timestamp="2024-01-15T10:30:00Z",
        user_address="3UHHLOMIQPPOP7LC6ZQSGFLAA2XEJDX6J5HHP74C5Q4XREUWZ54CX7PZLA",
        ipfs_image_hash="QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG"
    )

    print("=== Test Receipt Metadata ===")
    print(metadata_to_json(test_receipt))

    print("\n=== Validation Result ===")
    is_valid = validate_arc3_metadata(test_receipt)
    print(f"Is valid ARC-3: {is_valid}")

    print("\n=== Metadata Hash ===")
    metadata_hash = calculate_metadata_hash(test_receipt)
    print(f"SHA-256 Hash: {metadata_hash}")

    print("\n=== NFT ASA Config ===")
    nft_config = create_receipt_nft_config(
        test_receipt,
        "3UHHLOMIQPPOP7LC6ZQSGFLAA2XEJDX6J5HHP74C5Q4XREUWZ54CX7PZLA",
        "ipfs://QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG"  # Metadata JSON IPFS URL
    )
    print(json.dumps({k: v.hex() if isinstance(v, bytes) else v for k, v in nft_config.items()}, indent=2))