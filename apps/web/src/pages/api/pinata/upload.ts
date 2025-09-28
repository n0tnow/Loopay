import { NextApiRequest, NextApiResponse } from 'next';

interface PinataResponse {
  ipfsHash: string;
  url: string;
}

interface ErrorResponse {
  error: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<PinataResponse | ErrorResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { metadata } = req.body;

  if (!metadata) {
    return res.status(400).json({ error: 'Metadata is required' });
  }

  const pinataJwt = process.env.PINATA_JWT;

  if (!pinataJwt) {
    // Fallback to mock response if Pinata JWT not configured
    console.warn('PINATA_JWT not configured, using mock response');
    const mockHash = 'QmMockHash' + Math.random().toString(36).substring(7);
    return res.status(200).json({
      ipfsHash: mockHash,
      url: `https://gateway.pinata.cloud/ipfs/${mockHash}`
    });
  }

  try {
    // Upload JSON metadata to Pinata
    const pinataResponse = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${pinataJwt}`
      },
      body: JSON.stringify({
        pinataContent: metadata,
        pinataMetadata: {
          name: `loopay-receipt-${Date.now()}`,
          keyvalues: {
            app: 'loopay',
            type: 'receipt'
          }
        },
        pinataOptions: {
          cidVersion: 0
        }
      })
    });

    if (!pinataResponse.ok) {
      const errorData = await pinataResponse.text();
      console.error('Pinata upload failed:', errorData);
      throw new Error(`Pinata upload failed: ${pinataResponse.status}`);
    }

    const result = await pinataResponse.json();
    const ipfsHash = result.IpfsHash;

    return res.status(200).json({
      ipfsHash,
      url: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`
    });

  } catch (error) {
    console.error('Error uploading to Pinata:', error);
    return res.status(500).json({
      error: 'Failed to upload metadata to IPFS'
    });
  }
}