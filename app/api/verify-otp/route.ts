import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, otp, transactionType } = await request.json()

    // In a real implementation, you would:
    // 1. Retrieve stored OTP from database/Redis
    // 2. Check if OTP matches and hasn't expired
    // 3. Mark OTP as used to prevent replay attacks

    // For simulation, we'll validate the OTP format and simulate verification
    if (!otp || otp.length !== 6) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid OTP format",
        },
        { status: 400 },
      )
    }

    // In production:
    // const storedOtpData = await redis.get(`otp:${phoneNumber}`)
    // const otpData = JSON.parse(storedOtpData)
    // if (!otpData || otpData.otp !== otp || new Date() > new Date(otpData.expiresAt)) {
    //   return NextResponse.json({ success: false, message: 'Invalid or expired OTP' })
    // }

    // Simulate OTP verification (in production, compare with stored OTP)
    console.log(`[QRNG ATM] OTP verification attempt for ${phoneNumber}: ${otp}`)

    // For demo purposes, we'll accept any 6-digit OTP
    // In production, this would be a real comparison
    const isValid = /^\d{6}$/.test(otp)

    if (isValid) {
      // Mark OTP as used
      // await redis.del(`otp:${phoneNumber}`)

      return NextResponse.json({
        success: true,
        message: "OTP verified successfully",
        transactionType,
      })
    } else {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid OTP",
        },
        { status: 400 },
      )
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to verify OTP",
      },
      { status: 500 },
    )
  }
}
