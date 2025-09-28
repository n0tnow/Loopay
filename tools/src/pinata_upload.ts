import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '../.env' });

interface PinataUploadResponse {
  ipfsHash: string;
  url: string;
}

export async function uploadJsonToPinata(obj: any): Promise<PinataUploadResponse> {
  const pinataJwt = process.env.PINATA_JWT;

  if (!pinataJwt) {
    console.warn('PINATA_JWT not configured, using mock response');
    const mockHash = 'QmMockHash' + Math.random().toString(36).substring(7);
    return {
      ipfsHash: mockHash,
      url: `https://gateway.pinata.cloud/ipfs/${mockHash}`
    };
  }

  try {
    const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${pinataJwt}`
      },
      body: JSON.stringify({
        pinataContent: obj,
        pinataMetadata: {
          name: `loopay-upload-${Date.now()}`,
          keyvalues: {
            app: 'loopay',
            timestamp: new Date().toISOString()
          }
        },
        pinataOptions: {
          cidVersion: 0
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Pinata upload failed: ${response.status} - ${errorText}`);
    }

    const result = await response.json() as { IpfsHash: string };
    const ipfsHash = result.IpfsHash;

    return {
      ipfsHash,
      url: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`
    };

  } catch (error) {
    console.error('Error uploading to Pinata:', error);
    throw error;
  }
}

// Test function
export async function testPinataUpload(): Promise<void> {
  console.log('Testing Pinata upload...');

  const testData = {
    name: 'Test Upload',
    description: 'This is a test upload from Loopay tools',
    timestamp: new Date().toISOString(),
    data: {
      foo: 'bar',
      number: 42,
      array: [1, 2, 3]
    }
  };

  try {
    const result = await uploadJsonToPinata(testData);
    console.log('Upload successful!');
    console.log('IPFS Hash:', result.ipfsHash);
    console.log('URL:', result.url);
  } catch (error) {
    console.error('Upload failed:', error);
  }
}

// Run test if this file is executed directly
if (require.main === module) {
  testPinataUpload().catch(console.error);
}