import { NextRequest, NextResponse } from 'next/server';
import { DataService } from '@/lib/services/data-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, pin } = body;

    if (!orderId || !pin) {
      return NextResponse.json(
        { error: 'Order ID and 6-digit confirmation PIN are required.' },
        { status: 400 }
      );
    }

    const result = await DataService.verifyAndReleaseEscrow(orderId, pin);

    if (!result.success) {
      return NextResponse.json(
        { error: result.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      order: result.order,
      payoutReference: result.payoutReference,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to release escrow funds' },
      { status: 500 }
    );
  }
}
