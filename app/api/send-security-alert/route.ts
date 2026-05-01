import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, alertType, transactionType } = await request.json()

    // Simulate sending security alert SMS
    const alertMessage =
      alertType === "wrong_otp"
        ? `SECURITY ALERT: Someone attempted to access your account with wrong OTP for ${transactionType} transaction. If this wasn't you, please contact your bank immediately.`
        : `SECURITY ALERT: Suspicious activity detected on your account.`

    console.log(`[SECURITY ALERT] Sending to ${phoneNumber}: ${alertMessage}`)

    // In production, this would integrate with SMS service like Twilio
    // await smsService.send(phoneNumber, alertMessage)

    return NextResponse.json({
      success: true,
      message: "Security alert sent successfully",
      phoneNumber,
      alertType,
    })
  } catch (error) {
    console.error("Error sending security alert:", error)
    return NextResponse.json({ success: false, message: "Failed to send security alert" }, { status: 500 })
  }
}
