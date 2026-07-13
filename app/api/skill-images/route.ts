import { NextResponse } from 'next/server';
import path from 'path';
import { promises as fs } from 'fs';

export async function GET() {
  try {
    // Construct the path to the json file
    // Assumes app/data/cloudinary_assets.json structure
    const jsonDirectory = path.join(process.cwd(), 'app/data');
    const fileContents = await fs.readFile(jsonDirectory + '/cloudinary_assets.json', 'utf8');
    
    // Parse the data
    const data = JSON.parse(fileContents);

    // Return the data
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error reading image data:', error);
    return NextResponse.json({ error: 'Failed to load image data' }, { status: 500 });
  }
}