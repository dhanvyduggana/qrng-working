import { type NextRequest, NextResponse } from "next/server"

function generateQRNG(): string {
  const quantumSeed = crypto.getRandomValues(new Uint32Array(1))[0]
  const qrngValue = quantumSeed % 1000000 // Ensures number is between 0-999999
  return qrngValue.toString().padStart(6, "0")
}

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, transactionType } = await request.json()

    // Generate quantum OTP
    const otp = generateQRNG()

    // In a real implementation, you would:
    // 1. Store OTP in database with expiration time
    // 2. Send SMS to the phone number using SMS service (Twilio, AWS SNS, etc.)

    // For simulation, we'll just log the SMS sending
    console.log(`[QRNG ATM] SMS sent to ${phoneNumber}: Your OTP is ${otp}. Valid for 60 seconds.`)

    // Store OTP temporarily (in production, use Redis or database)
    const otpData = {
      otp,
      phoneNumber,
      transactionType,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 60000), // 60 seconds
      verified: false,
    }

    // In production, store in database/Redis
    // await redis.setex(`otp:${phoneNumber}`, 60, JSON.stringify(otpData))

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully",
      otp: otp, // Added OTP to response for mobile interface display
      expiresIn: 60,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to generate OTP",
      },
      { status: 500 },
    )
  }
}
