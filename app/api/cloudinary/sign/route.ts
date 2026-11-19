import { NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth';
import { getUploadSignature } from '@/lib/cloudinary';

export async function POST() {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json(
      { error: 'Non autorisé' },
      { status: 401 }
    );
  }

  try {
    const signatureData = getUploadSignature();
    return NextResponse.json(signatureData);
  } catch {
    return NextResponse.json(
      { error: 'Erreur lors de la génération de la signature' },
      { status: 500 }
    );
  }
}
