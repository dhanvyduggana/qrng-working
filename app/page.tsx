"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Shield, CheckCircle, Zap, CreditCard, DollarSign, Eye, ArrowRight, ArrowRightLeft } from "lucide-react"

function generateQRNG(): string {
  const quantumSeed = crypto.getRandomValues(new Uint32Array(1))[0]
  const qrngValue = quantumSeed % 1000000 // Ensures number is between 0-999999
  return qrngValue.toString().padStart(6, "0")
}

type ATMStep =
  | "insert_card"
  | "select_language"
  | "enter_pin"
  | "otp_verification"
  | "select_transaction"
  | "select_account"
  | "enter_amount"
  | "enter_transfer_details" // Added new step for transfer details
  | "confirm_transfer" // Added new step for transfer confirmation
  | "withdrawal_confirmation" // Added new step for withdrawal confirmation
  | "processing"
  | "collect_cash"
  | "receipt"
  | "complete"

interface ATMTransaction {
  type: "withdrawal" | "balance" | "deposit" | "transfer"
  amount?: number
  account: "savings" | "checking"
  otp: string
  verified: boolean
  recipientAccount?: string
  recipientName?: string
  recipientBank?: string
  status?: string
  timestamp?: string
}

const translations = {
  English: {
    welcome: "Welcome to Quantum Secure ATM",
    insertCard: "Please insert your ATM card to begin",
    insertCardButton: "Insert Card (Simulate)",
    selectLanguage: "Select Language",
    enterPin: "Enter Your 4-Digit PIN",
    pinWarning: "Make sure nobody is watching",
    continue: "Continue",
    quantumSecurity: "Quantum Security Verification",
    otpSent: "OTP sent to",
    generatingOtp: "Generating Quantum OTP...",
    yourOtp: "Your QRNG OTP",
    expiresIn: "Expires in",
    enterOtp: "Enter 6-digit OTP",
    verifyOtp: "Verify OTP",
    selectTransaction: "Select Transaction Type",
    cashWithdrawal: "Cash Withdrawal",
    balanceInquiry: "Balance Inquiry",
    deposit: "Deposit",
    transfer: "Transfer",
    selectAccount: "Select Account Type",
    savingsAccount: "Savings Account",
    checkingAccount: "Checking Account",
    enterAmount: "Enter Withdrawal Amount",
    newOtpRequired: "New QRNG OTP Required",
    sentTo: "Sent to",
    enterAmountPlaceholder: "Enter amount",
    enterOtpConfirm: "Enter OTP to confirm",
    confirmWithdrawal: "Confirm Withdrawal",
    processing: "Processing Transaction...",
    pleaseWait: "Please wait",
    transactionSuccessful: "Transaction Successful",
    collectCash: "Please collect your cash:",
    countMoney: "Count your money before leaving",
    transactionReceipt: "Transaction Receipt",
    transaction: "Transaction:",
    amount: "Amount:",
    account: "Account:",
    qrngOtpUsed: "QRNG OTP Used:",
    status: "Status:",
    verified: "Verified ✓",
    noReceipt: "No Receipt",
    printReceipt: "Print Receipt",
    transactionComplete: "Transaction Complete",
    takeCard: "Please remember to take your card",
    takeCardExit: "Take Card & Exit",
    qrngSecured: "QRNG Secured",
    enhancedWith: "Enhanced with quantum random number generation",
    enterRecipientAccount: "Enter Recipient Account Number",
    recipientAccountPlaceholder: "Enter 10-digit account number",
    recipientDetails: "Recipient Details",
    recipientName: "Name:",
    recipientBank: "Bank:",
    transferAmount: "Transfer Amount",
    confirmTransfer: "Confirm Transfer",
    transferTo: "Transfer to:",
    transferSuccessful: "Transfer Successful",
    moneyTransferred: "Money transferred successfully to",
    back: "Back",
    from: "From",
    to: "To",
  },
  Telugu: {
    welcome: "క్వాంటం సెక్యూర్ ATM కి స్వాగతం",
    insertCard: "దయచేసి మీ ATM కార్డ్ ను చొప్పించండి",
    insertCardButton: "కార్డ్ చొప్పించండి (అనుకరణ)",
    selectLanguage: "భాష ఎంచుకోండి",
    enterPin: "మీ 4-అంకెల PIN నమోదు చేయండి",
    pinWarning: "ఎవరూ చూడకుండి జాగ్రత్త పడండి",
    continue: "కొనసాగించు",
    quantumSecurity: "క్వాంటం సెక్యూరిటీ వెరిఫికేషన్",
    otpSent: "OTP పంపబడింది",
    generatingOtp: "క్వాంటం OTP జనరేట్ చేస్తోంది...",
    yourOtp: "మీ QRNG OTP",
    expiresIn: "గడువు ముగుస్తుంది",
    enterOtp: "6-అంకెల OTP నమోదు చేయండి",
    verifyOtp: "OTP వెరిఫై చేయండి",
    selectTransaction: "లావాదేవీ రకం ఎంచుకోండి",
    cashWithdrawal: "నగదు ఉపసంహరణ",
    balanceInquiry: "బ్యాలెన్స్ విచారణ",
    deposit: "డిపాజిట్",
    transfer: "బదిలీ",
    selectAccount: "ఖాతా రకం ఎంచుకోండి",
    savingsAccount: "పొదుపు ఖాతా",
    checkingAccount: "చెకింగ్ ఖాతా",
    enterAmount: "ఉపసంహరణ మొత్తం నమోదు చేయండి",
    newOtpRequired: "కొత్త QRNG OTP అవసరం",
    sentTo: "పంపబడింది",
    enterAmountPlaceholder: "మొత్తం నమోదు చేయండి",
    enterOtpConfirm: "నిర్ధారణక్కాగి OTP నమోదు చేయండి",
    confirmWithdrawal: "ఉపసంహరణ నిర్ధారించు",
    processing: "లావాదేవీ ప్రాసెస్ చేస్తోంది...",
    pleaseWait: "దయచేసి వేచి ఉండండి",
    transactionSuccessful: "లావాదేవీ విజయవంతం",
    collectCash: "దయచేసి మీ నగదు తీసుకోండి:",
    countMoney: "వెళ్ళే ముందు డబ్బు లెక్కించండి",
    transactionReceipt: "లావాదేవీ రసీదు",
    transaction: "లావాదేవీ:",
    amount: "మొత్తం:",
    account: "ఖాతా:",
    qrngOtpUsed: "QRNG OTP ఉపయోగించబడింది:",
    status: "స్థితి:",
    verified: "వెరిఫై చేయబడింది ✓",
    noReceipt: "రసీదు వద్దు",
    printReceipt: "రసీదు ప్రింట్ చేయండి",
    transactionComplete: "లావాదేవీ పూర్తయింది",
    takeCard: "దయచేసి మీ కార్డ్ తీసుకోవాలని గుర్తుంచుకోండి",
    takeCardExit: "కార్డ్ తీసుకొని బయటకు వెళ్ళండి",
    qrngSecured: "QRNG సురక్షితం",
    enhancedWith: "క్వాంటం రాండమ్ నంబర్ జనరేషన్‌తో మెరుగుపరచబడింది",
    enterRecipientAccount: "గ్రహీత ఖాతా నంబర్ నమోదు చేయండి",
    recipientAccountPlaceholder: "10-అంకెల ఖాతా నంబర్ నమోదు చేయండి",
    recipientDetails: "గ్రహీత వివరాలు",
    recipientName: "పేరు:",
    recipientBank: "బ్యాంక్:",
    transferAmount: "బదిలీ మొత్తం",
    confirmTransfer: "బదిలీ నిర్ధారించు",
    transferTo: "బదిలీ చేయండి:",
    transferSuccessful: "బదిలీ విజయవంతం",
    moneyTransferred: "డబ్బు విజయవంతంగా బదిలీ చేయబడింది",
    back: "వెనుకు",
    from: "నుండి",
    to: "కు",
  },
  Hindi: {
    welcome: "क्वांटम सिक्योर ATM में आपका स्वागत है",
    insertCard: "कृपया अपना ATM कार्ड डालें",
    insertCardButton: "कार्ड डालें (सिमुलेट)",
    selectLanguage: "भाषा चुनें",
    enterPin: "अपना 4-अंकीय PIN दर्ज करें",
    pinWarning: "सुनिश्चित करें कि कोई नहीं देख रहा",
    continue: "जारी रखें",
    quantumSecurity: "क्वांटम सिक्योरिटी वेरिफिकेशन",
    otpSent: "OTP भेजा गया",
    generatingOtp: "क्वांटम OTP जेनरेट कर रहे हैं...",
    yourOtp: "आपका QRNG OTP",
    expiresIn: "समाप्त होगा",
    enterOtp: "6-अंकीय OTP दर्ज करें",
    verifyOtp: "OTP वेरिफाई करें",
    selectTransaction: "लेनदेन प्रकार चुनें",
    cashWithdrawal: "नकद निकासी",
    balanceInquiry: "बैलेंस पूछताछ",
    deposit: "जमा",
    transfer: "स्थानांतरण",
    selectAccount: "खाता प्रकार चुनें",
    savingsAccount: "बचत खाता",
    checkingAccount: "चेकिंग खाता",
    enterAmount: "निकासी राशि दर्ज करें",
    newOtpRequired: "नया QRNG OTP आवश्यक",
    sentTo: "भेजा गया",
    enterAmountPlaceholder: "राशि दर्ज करें",
    enterOtpConfirm: "पुष्टि के लिए OTP दर्ज करें",
    confirmWithdrawal: "निकासी की पुष्टि करें",
    processing: "लेनदेन प्रोसेस कर रहे हैं...",
    pleaseWait: "कृपया प्रतीक्षा करें",
    transactionSuccessful: "लेनदेन सफल",
    collectCash: "कृपया अपना नकद लें:",
    countMoney: "जाने से पहले पैसे गिनें",
    transactionReceipt: "लेनदेन रसीद",
    transaction: "लेनदेन:",
    amount: "राशि:",
    account: "खाता:",
    qrngOtpUsed: "QRNG OTP उपयोग किया गया:",
    status: "स्थिति:",
    verified: "सत्यापित ✓",
    noReceipt: "कोई रसीद नहीं",
    printReceipt: "रसीद प्रिंट करें",
    transactionComplete: "लेनदेन पूर्ण",
    takeCard: "कृपया अपना कार्ड लेना याद रखें",
    takeCardExit: "कार्ड लें और बाहर निकलें",
    qrngSecured: "QRNG सुरक्षित",
    enhancedWith: "क्वांटम रैंडम नंबर जेनरेशन के साथ बेहतर",
    enterRecipientAccount: "प्राप्तकर्ता खाता संख्या दर्ज करें",
    recipientAccountPlaceholder: "10-अंकीय खाता संख्या दर्ज करें",
    recipientDetails: "प्राप्तकर्ता विवरण",
    recipientName: "नाम:",
    recipientBank: "बैंक:",
    transferAmount: "स्थानांतरण राशि",
    confirmTransfer: "स्थानांतरण की पुष्टि करें",
    transferTo: "स्थानांतरण:",
    transferSuccessful: "स्थानांतरण सफल",
    moneyTransferred: "पैसा सफलतापूर्वक स्थानांतरित किया गया",
    back: "वापस",
    from: "से",
    to: "तक",
  },
  Kannada: {
    welcome: "ಕ್ವಾಂಟಮ್ ಸೆಕ್ಯೂರ್ ATM ಗೆ ಸ್ವಾಗತ",
    insertCard: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ATM ಕಾರ್ಡ್ ಅನ್ನು ಸೇರಿಸಿ",
    insertCardButton: "ಕಾರ್ಡ್ ಸೇರಿಸಿ (ಸಿಮ್ಯುಲೇಟ್)",
    selectLanguage: "ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ",
    enterPin: "ನಿಮ್ಮ 4-ಅಂಕಿಯ PIN ನಮೂದಿಸಿ",
    pinWarning: "ಯಾರೂ ನೋಡುತ್ತಿಲ್ಲ ಎಂದು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ",
    continue: "ಮುಂದುವರಿಸಿ",
    quantumSecurity: "ಕ್ವಾಂಟಮ್ ಸೆಕ್ಯೂರಿಟಿ ವೆರಿಫಿಕೇಶನ್",
    otpSent: "OTP ಕಳುಹಿಸಲಾಗಿದೆ",
    generatingOtp: "ಕ್ವಾಂಟಮ್ OTP ಜನರೇಟ್ ಮಾಡುತ್ತಿದೆ...",
    yourOtp: "ನಿಮ್ಮ QRNG OTP",
    expiresIn: "ಅವಧಿ ಮುಗಿಯುತ್ತದೆ",
    enterOtp: "6-ಅಂಕಿಯ OTP ನಮೂದಿಸಿ",
    verifyOtp: "OTP ಪರಿಶೀಲಿಸಿ",
    selectTransaction: "ವ್ಯವಹಾರ ಪ್ರಕಾರ ಆಯ್ಕೆಮಾಡಿ",
    cashWithdrawal: "ನಗದು ಹಿಂಪಡೆಯುವಿಕೆ",
    balanceInquiry: "ಬ್ಯಾಲೆನ್ಸ್ ವಿಚಾರಣೆ",
    deposit: "ಠೇವಣಿ",
    transfer: "ವರ್ಗಾವಣೆ",
    selectAccount: "ಖಾತೆ ಪ್ರಕಾರ ಆಯ್ಕೆಮಾಡಿ",
    savingsAccount: "ಉಳಿತಾಯ ಖಾತೆ",
    checkingAccount: "ಚೆಕಿಂಗ್ ಖಾತೆ",
    enterAmount: "ಹಿಂಪಡೆಯುವ ಮೊತ್ತ ನಮೂದಿಸಿ",
    newOtpRequired: "ಹೊಸ QRNG OTP ಅಗತ್ಯ",
    sentTo: "ಕಳುಹಿಸಲಾಗಿದೆ",
    enterAmountPlaceholder: "ಮೊತ್ತ ನಮೂದಿಸಿ",
    enterOtpConfirm: "ದೃಢೀಕರಣಕ್ಕಾಗಿ OTP ನಮೂದಿಸಿ",
    confirmWithdrawal: "ಹಿಂಪಡೆಯುವಿಕೆ ದೃಢೀಕರಿಸಿ",
    processing: "ವ್ಯವಹಾರ ಪ್ರಕ್ರಿಯೆಗೊಳಿಸುತ್ತಿದೆ...",
    pleaseWait: "ದಯವಿಟ್ಟು ಕಾಯಿರಿ",
    transactionSuccessful: "ವ್ಯವಹಾರ ಯಶಸ್ವಿ",
    collectCash: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ನಗದು ತೆಗೆದುಕೊಳ್ಳಿ:",
    countMoney: "ಹೋಗುವ ಮೊದಲು ಹಣವನ್ನು ಎಣಿಸಿ",
    transactionReceipt: "ವ್ಯವಹಾರ ರಸೀದಿ",
    transaction: "ವ್ಯವಹಾರ:",
    amount: "ಮೊತ್ತ:",
    account: "ಖಾತೆ:",
    qrngOtpUsed: "QRNG OTP ಬಳಸಲಾಗಿದೆ:",
    status: "ಸ್ಥಿತಿ:",
    verified: "ಪರಿಶೀಲಿಸಲಾಗಿದೆ ✓",
    noReceipt: "ರಸೀದಿ ಬೇಡ",
    printReceipt: "ರಸೀದಿ ಮುದ್ರಿಸಿ",
    transactionComplete: "ವ್ಯವಹಾರ ಪೂರ್ಣಗೊಂಡಿದೆ",
    takeCard: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಕಾರ್ಡ್ ತೆಗೆದುಕೊಂಡು ಹೊರಡಿ",
    takeCardExit: "ಕಾರ್ಡ್ ತೆಗೆದುಕೊಂಡು ಹೊರಡಿ",
    qrngSecured: "QRNG ಸುರಕ್ಷಿತ",
    enhancedWith: "ಕ್ವಾಂಟಮ್ ರ್ಯಾಂಡಮ್ ನಂಬರ್ ಜನರೇಶನ್‌ನೊಂದಿಗೆ ವರ್ಧಿಸಲಾಗಿದೆ",
    enterRecipientAccount: "ಸ್ವೀಕರಿಸುವವರ ಖಾತೆ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ",
    recipientAccountPlaceholder: "10-ಅಂಕಿಯ ಖಾತೆ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ",
    recipientDetails: "ಸ್ವೀಕರಿಸುವವರ ವಿವರಗಳು",
    recipientName: "ಹೆಸರು:",
    recipientBank: "ಬ್ಯಾಂಕ್:",
    transferAmount: "ವರ್ಗಾವಣೆ ಮೊತ್ತ",
    confirmTransfer: "ವರ್ಗಾವಣೆ ದೃಢೀಕರಿಸಿ",
    transferTo: "ವರ್ಗಾವಣೆ:",
    transferSuccessful: "ವರ್ಗಾವಣೆ ಯಶಸ್ವಿ",
    moneyTransferred: "ಹಣವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ವರ್ಗಾವಣೆ ಮಾಡಲಾಗಿದೆ",
    back: "ಹಿಂದಿ",
    from: "ಇಂದಿ",
    to: "ಇಲ್ಲಿ",
  },
}

export default function QRNGATMInterface() {
  const [currentStep, setCurrentStep] = useState<ATMStep>("insert_card")
  const [selectedLanguage, setSelectedLanguage] = useState<string>("English")
  const [enteredPIN, setEnteredPIN] = useState<string>("")
  const [enteredOTP, setEnteredOTP] = useState<string>("")
  const [transaction, setTransaction] = useState<ATMTransaction | null>(null)
  const [withdrawalAmount, setWithdrawalAmount] = useState<string>("")
  const [isGeneratingOTP, setIsGeneratingOTP] = useState<boolean>(false)
  const [phoneNumber] = useState<string>("+1 (555) 123-4567")
  const [otpTimer, setOtpTimer] = useState<number>(60)
  const [otpExpired, setOtpExpired] = useState<boolean>(false)
  const [recipientAccount, setRecipientAccount] = useState<string>("")
  const [mobileMessages, setMobileMessages] = useState<
    Array<{
      id: string
      type: "otp" | "security_alert"
      message: string
      timestamp: Date
      otp?: string
    }>
  >([])

  const t = translations[selectedLanguage as keyof typeof translations] || translations.English

  useEffect(() => {
    if (
      (currentStep === "otp_verification" ||
        currentStep === "enter_amount" ||
        currentStep === "confirm_transfer" ||
        currentStep === "withdrawal_confirmation") &&
      otpTimer > 0
    ) {
      const timer = setTimeout(() => setOtpTimer(otpTimer - 1), 1000)
      return () => clearTimeout(timer)
    } else if (otpTimer === 0) {
      setOtpExpired(true)
    }
  }, [currentStep, otpTimer])

  const handlePINSubmit = async () => {
    if (enteredPIN.length === 4) {
      setIsGeneratingOTP(true)
      try {
        const response = await fetch("/api/generate-otp", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phoneNumber,
            transactionType: "authentication",
          }),
        })

        const result = await response.json()

        if (result.success) {
          setMobileMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              type: "otp",
              message: `Your ATM OTP is: ${result.otp}. Valid for 1 minute. Do not share with anyone.`,
              timestamp: new Date(),
              otp: result.otp,
            },
          ])

          setIsGeneratingOTP(false)
          setCurrentStep("otp_verification")
          setOtpTimer(60)
          setOtpExpired(false)
        } else {
          alert("Failed to send OTP. Please try again.")
          setIsGeneratingOTP(false)
        }
      } catch (error) {
        console.error("Error generating OTP:", error)
        alert("Network error. Please try again.")
        setIsGeneratingOTP(false)
      }
    }
  }

  const handleOTPVerification = async () => {
    if (enteredOTP.length === 6) {
      try {
        const response = await fetch("/api/verify-otp", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phoneNumber,
            otp: enteredOTP,
            transactionType: "authentication",
          }),
        })

        const result = await response.json()

        if (result.success) {
          setCurrentStep("select_transaction")
          setEnteredOTP("")
        } else {
          setMobileMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              type: "security_alert",
              message: `SECURITY ALERT: Someone attempted to use wrong OTP on your account at ${new Date().toLocaleTimeString()}. If this wasn't you, contact bank immediately.`,
              timestamp: new Date(),
            },
          ])

          await fetch("/api/send-security-alert", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              phoneNumber,
              alertType: "wrong_otp",
              transactionType: "authentication",
            }),
          })
          alert(result.message || "Invalid OTP. Please try again.")
          setEnteredOTP("")
        }
      } catch (error) {
        console.error("Error verifying OTP:", error)
        alert("Network error. Please try again.")
      }
    }
  }

  const handleTransactionSelect = async (type: ATMTransaction["type"]) => {
    console.log("[v0] Transaction selected:", type)
    setIsGeneratingOTP(true)
    try {
      console.log("[v0] Sending OTP generation request for:", type)
      const response = await fetch("/api/generate-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber,
          transactionType: type,
        }),
      })

      console.log("[v0] OTP API response status:", response.status)
      const result = await response.json()
      console.log("[v0] OTP API result:", result)

      if (result.success) {
        console.log("[v0] OTP generated successfully:", result.otp)
        setMobileMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            type: "otp",
            message: `Your ${type.toUpperCase()} OTP is: ${result.otp}. Valid for 1 minute. Do not share with anyone.`,
            timestamp: new Date(),
            otp: result.otp,
          },
        ])

        setTransaction({
          type,
          account: "savings",
          otp: result.otp,
          verified: false,
        })
        setIsGeneratingOTP(false)
        setOtpTimer(60)
        setOtpExpired(false)

        if (type === "transfer") {
          setCurrentStep("enter_transfer_details")
        } else {
          console.log("[v0] Moving to select_account step")
          setCurrentStep("select_account")
        }
      } else {
        console.log("[v0] OTP generation failed:", result.message)
        alert("Failed to generate OTP. Please try again.")
        setIsGeneratingOTP(false)
      }
    } catch (error) {
      console.error("[v0] Error generating OTP:", error)
      alert("Network error. Please try again.")
      setIsGeneratingOTP(false)
    }
  }

  const handleResendOTP = async () => {
    setIsGeneratingOTP(true)
    setOtpExpired(false)
    setEnteredOTP("")

    try {
      const transactionType =
        currentStep === "otp_verification" ? "authentication" : transaction?.type || "authentication"

      const response = await fetch("/api/generate-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber,
          transactionType,
        }),
      })

      const result = await response.json()

      if (result.success) {
        setMobileMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString(),
            type: "otp",
            message: `RESENT: Your ${transactionType.toUpperCase()} OTP is: ${result.otp}. Valid for 1 minute. Do not share with anyone.`,
            timestamp: new Date(),
            otp: result.otp,
          },
        ])

        setIsGeneratingOTP(false)
        setOtpTimer(60)
      } else {
        alert("Failed to resend OTP. Please try again.")
        setIsGeneratingOTP(false)
      }
    } catch (error) {
      console.error("Error resending OTP:", error)
      alert("Network error. Please try again.")
      setIsGeneratingOTP(false)
    }
  }

  const fetchRecipientDetails = (accountNumber: string) => {
    const mockRecipients: { [key: string]: { name: string; bank: string } } = {
      "1234567890": { name: "John Smith", bank: "ABC Bank" },
      "9876543210": { name: "Sarah Johnson", bank: "XYZ Bank" },
      "5555666677": { name: "Mike Wilson", bank: "DEF Bank" },
    }
    return mockRecipients[accountNumber] || { name: "Unknown Account", bank: "Unknown Bank" }
  }

  const handleTransferConfirmation = async () => {
    if (transaction && enteredOTP.length === 6) {
      try {
        const response = await fetch("/api/verify-otp", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phoneNumber,
            otp: enteredOTP,
            transactionType: transaction.type,
          }),
        })

        const result = await response.json()

        if (result.success) {
          setTransaction({
            ...transaction,
            amount: Number.parseInt(withdrawalAmount),
            verified: true,
          })
          setCurrentStep("processing")
          setTimeout(() => setCurrentStep("collect_cash"), 2000)
        } else {
          await fetch("/api/send-security-alert", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              phoneNumber,
              alertType: "wrong_otp",
              transactionType: transaction.type,
            }),
          })
          alert(result.message || "Invalid OTP. Transaction cancelled.")
          setEnteredOTP("")
        }
      } catch (error) {
        console.error("Error verifying transfer OTP:", error)
        alert("Network error. Transaction cancelled.")
      }
    }
  }

  const addMobileMessage = (message: { type: string; content: string; timestamp: string }) => {
    setMobileMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        type: message.type === "success" ? "success" : "security_alert",
        message: message.content,
        timestamp: new Date(message.timestamp),
      },
    ])
  }

  const handleWithdrawal = async () => {
    console.log("[v0] Withdrawal button clicked!")
    console.log("[v0] Withdrawal attempt with:", {
      otpLength: enteredOTP.length,
      amount: withdrawalAmount,
      enteredOTP: enteredOTP,
      transaction: transaction,
      currentStep: currentStep,
    })

    if (transaction && enteredOTP.length === 6 && withdrawalAmount) {
      try {
        console.log("[v0] Verifying withdrawal OTP...")
        const response = await fetch("/api/verify-otp", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phoneNumber,
            otp: enteredOTP,
            transactionType: transaction.type,
          }),
        })

        console.log("[v0] Verify OTP response status:", response.status)
        const result = await response.json()
        console.log("[v0] Verify OTP result:", result)

        if (result.success) {
          console.log("[v0] OTP verified successfully, moving to withdrawal confirmation")
          setCurrentStep("withdrawal_confirmation")
          setEnteredOTP("")
          addMobileMessage({
            type: "success",
            content: `Transaction verified successfully. Processing withdrawal of $${withdrawalAmount}.`,
            timestamp: new Date().toLocaleTimeString(),
          })
        } else {
          console.log("[v0] OTP verification failed:", result.message)
          await fetch("/api/send-security-alert", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              phoneNumber,
              alertType: "wrong_otp",
              transactionType: transaction.type,
            }),
          })
          alert(result.message || "Invalid OTP. Transaction cancelled.")
          setEnteredOTP("")
        }
      } catch (error) {
        console.error("[v0] Error verifying withdrawal OTP:", error)
        alert("Network error. Transaction cancelled.")
      }
    } else {
      console.log("[v0] Withdrawal validation failed:", {
        hasTransaction: !!transaction,
        otpLength: enteredOTP.length,
        hasAmount: !!withdrawalAmount,
        withdrawalAmount: withdrawalAmount,
      })
      alert("Please enter both amount and 6-digit OTP")
    }
  }

  const handleFinalWithdrawal = () => {
    setTransaction({
      ...transaction,
      amount: Number.parseInt(withdrawalAmount),
      status: "completed",
      timestamp: new Date().toISOString(),
    })
    setCurrentStep("processing")
    setTimeout(() => {
      setCurrentStep("collect_cash")
    }, 3000)
  }

  const renderMobileInterface = () => {
    return (
      <Card className="w-full max-w-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium">Mobile Phone</span>
            </div>
            <span className="text-xs text-gray-500">{phoneNumber}</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 max-h-96 overflow-y-auto">
          {mobileMessages.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">📱</div>
              <p className="text-sm">Waiting for messages...</p>
            </div>
          ) : (
            mobileMessages.map((msg) => (
              <div
                key={msg.id}
                className={`p-3 rounded-lg ${
                  msg.type === "otp" ? "bg-blue-50 border border-blue-200" : "bg-red-50 border border-red-200"
                }`}
              >
                <div className="flex items-start justify-between mb-1">
                  <span className={`text-xs font-medium ${msg.type === "otp" ? "text-blue-600" : "text-red-600"}`}>
                    {msg.type === "otp" ? "🔐 Bank OTP" : "⚠️ Security Alert"}
                  </span>
                  <span className="text-xs text-gray-500">{msg.timestamp.toLocaleTimeString()}</span>
                </div>
                <p className="text-sm text-gray-800 leading-relaxed">{msg.message}</p>
                {msg.otp && (
                  <div className="mt-2 p-2 bg-white rounded border">
                    <span className="text-lg font-mono font-bold text-blue-600">{msg.otp}</span>
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    )
  }

  const resetATM = () => {
    setCurrentStep("insert_card")
    setSelectedLanguage("English")
    setEnteredPIN("")
    setEnteredOTP("")
    setTransaction(null)
    setWithdrawalAmount("")
    setRecipientAccount("")
    setOtpTimer(60)
    setOtpExpired(false)
    setMobileMessages([])
  }

  const renderATMStep = () => {
    switch (currentStep) {
      case "insert_card":
        return (
          <div className="text-center space-y-6">
            <CreditCard className="h-16 w-16 mx-auto text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900">{t.welcome}</h2>
            <p className="text-gray-600">{t.insertCard}</p>
            <Button onClick={() => setCurrentStep("select_language")} size="lg" className="w-full">
              <ArrowRight className="h-4 w-4 mr-2" />
              {t.insertCardButton}
            </Button>
          </div>
        )

      case "select_language":
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-center text-gray-900">{t.selectLanguage}</h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { code: "English", name: "English" },
                { code: "Telugu", name: "తెలుగు" },
                { code: "Hindi", name: "हिंदी" },
                { code: "Kannada", name: "ಕನ್ನಡ" },
              ].map((lang) => (
                <Button
                  key={lang.code}
                  variant={selectedLanguage === lang.code ? "default" : "outline"}
                  onClick={() => {
                    setSelectedLanguage(lang.code)
                    setCurrentStep("enter_pin")
                  }}
                  className="h-16 flex flex-col justify-center"
                >
                  <span className="font-medium text-base">{lang.name}</span>
                  <span className="text-xs opacity-70">{lang.code}</span>
                </Button>
              ))}
            </div>
          </div>
        )

      case "enter_pin":
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900">{t.enterPin}</h2>
              <p className="text-sm text-gray-600 mt-2">{t.pinWarning}</p>
            </div>
            <div className="space-y-4">
              <Input
                type="password"
                placeholder="••••"
                value={enteredPIN}
                onChange={(e) => setEnteredPIN(e.target.value.slice(0, 4))}
                className="text-center text-2xl font-mono"
                maxLength={4}
              />
              <Button onClick={handlePINSubmit} disabled={enteredPIN.length !== 4} className="w-full" size="lg">
                {t.continue}
              </Button>
            </div>
          </div>
        )

      case "otp_verification":
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Shield className="h-12 w-12 mx-auto text-blue-600 mb-4" />
              <h2 className="text-xl font-bold text-gray-900">{t.quantumSecurity}</h2>
              <p className="text-sm text-gray-600">
                {t.otpSent} {phoneNumber}
              </p>
            </div>

            {isGeneratingOTP ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4" />
                <p className="text-gray-700">{t.generatingOtp}</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                  <div className="text-sm text-gray-600">OTP sent to your registered mobile number</div>
                  <div className="text-lg font-medium text-blue-700">{phoneNumber}</div>
                  {!otpExpired ? (
                    <div className="text-xs text-gray-500">
                      {t.expiresIn} {otpTimer}s
                    </div>
                  ) : (
                    <div className="text-xs text-red-500 font-medium">OTP Expired</div>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Enter the OTP</label>
                  <Input
                    placeholder={t.enterOtp}
                    value={enteredOTP}
                    onChange={(e) => setEnteredOTP(e.target.value.slice(0, 6))}
                    className="text-center text-xl font-mono"
                    maxLength={6}
                    disabled={otpExpired}
                  />
                </div>
                {!otpExpired ? (
                  <Button
                    onClick={handleOTPVerification}
                    disabled={enteredOTP.length !== 6}
                    className="w-full"
                    size="lg"
                  >
                    {t.verifyOtp}
                  </Button>
                ) : (
                  <Button onClick={handleResendOTP} className="w-full bg-transparent" size="lg" variant="outline">
                    Resend OTP
                  </Button>
                )}
              </div>
            )}
          </div>
        )

      case "select_transaction":
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-center text-gray-900">{t.selectTransaction}</h2>
            <div className="grid grid-cols-2 gap-4">
              <Button onClick={() => handleTransactionSelect("withdrawal")} className="h-20 flex-col" variant="outline">
                <DollarSign className="h-6 w-6 mb-2" />
                {t.cashWithdrawal}
              </Button>
              <Button onClick={() => handleTransactionSelect("balance")} className="h-20 flex-col" variant="outline">
                <Eye className="h-6 w-6 mb-2" />
                {t.balanceInquiry}
              </Button>
              <Button onClick={() => handleTransactionSelect("deposit")} className="h-20 flex-col" variant="outline">
                <CreditCard className="h-6 w-6 mb-2" />
                {t.deposit}
              </Button>
              <Button onClick={() => handleTransactionSelect("transfer")} className="h-20 flex-col" variant="outline">
                <ArrowRight className="h-6 w-6 mb-2" />
                {t.transfer}
              </Button>
            </div>
          </div>
        )

      case "select_account":
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-center text-gray-900">{t.selectAccount}</h2>
            <div className="space-y-4">
              <Button
                onClick={() => {
                  if (transaction?.type === "withdrawal") {
                    setCurrentStep("enter_amount")
                  } else {
                    setCurrentStep("processing")
                    setTimeout(() => setCurrentStep("receipt"), 2000)
                  }
                }}
                className="w-full h-16"
                variant="outline"
              >
                {t.savingsAccount}
              </Button>
              <Button
                onClick={() => {
                  if (transaction?.type === "withdrawal") {
                    setCurrentStep("enter_amount")
                  } else {
                    setCurrentStep("processing")
                    setTimeout(() => setCurrentStep("receipt"), 2000)
                  }
                }}
                className="w-full h-16"
                variant="outline"
              >
                {t.checkingAccount}
              </Button>
            </div>
          </div>
        )

      case "enter_transfer_details":
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-center text-gray-900">{t.enterRecipientAccount}</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Recipient Account Number</label>
                <Input
                  type="text"
                  placeholder={t.recipientAccountPlaceholder}
                  value={recipientAccount}
                  onChange={(e) => setRecipientAccount(e.target.value.slice(0, 10))}
                  className="text-center text-lg font-mono"
                  maxLength={10}
                />
              </div>

              {recipientAccount.length === 10 && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-medium text-green-800 mb-2">{t.recipientDetails}</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t.recipientName}</span>
                      <span className="text-gray-900">{fetchRecipientDetails(recipientAccount).name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t.recipientBank}</span>
                      <span className="text-gray-900">{fetchRecipientDetails(recipientAccount).bank}</span>
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={() => {
                  if (recipientAccount.length === 10) {
                    const recipientDetails = fetchRecipientDetails(recipientAccount)
                    setTransaction((prev) =>
                      prev
                        ? {
                            ...prev,
                            recipientAccount,
                            recipientName: recipientDetails.name,
                            recipientBank: recipientDetails.bank,
                          }
                        : null,
                    )
                    setCurrentStep("confirm_transfer")
                  }
                }}
                disabled={recipientAccount.length !== 10}
                className="w-full"
                size="lg"
              >
                {t.continue}
              </Button>
            </div>
          </div>
        )

      case "confirm_transfer":
        return (
          <div className="space-y-6">
            <div className="text-center">
              <ArrowRightLeft className="h-12 w-12 mx-auto text-blue-600 mb-4" />
              <h2 className="text-xl font-bold text-gray-900">{t.confirmTransfer}</h2>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">{t.from}:</span>
                <span className="font-medium">Your Savings Account</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t.to}:</span>
                <span className="font-medium">{recipientAccount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t.recipientName}:</span>
                <span className="font-medium">John Smith</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t.amount}:</span>
                <span className="font-medium text-lg">${withdrawalAmount}</span>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
              <div className="text-sm text-gray-600">OTP sent to your registered mobile number</div>
              <div className="text-lg font-medium text-blue-700">{phoneNumber}</div>
              {!otpExpired ? (
                <div className="text-xs text-gray-500">
                  {t.expiresIn} {otpTimer}s
                </div>
              ) : (
                <div className="text-xs text-red-500 font-medium">OTP Expired</div>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Enter the new OTP</label>
              <Input
                placeholder={t.enterOtp}
                value={enteredOTP}
                onChange={(e) => setEnteredOTP(e.target.value.slice(0, 6))}
                className="text-center text-xl font-mono"
                maxLength={6}
                disabled={otpExpired}
              />
            </div>

            <div className="space-y-2">
              {!otpExpired ? (
                <>
                  <Button
                    onClick={handleTransferConfirmation}
                    disabled={enteredOTP.length !== 6}
                    className="w-full"
                    size="lg"
                  >
                    {t.confirmTransfer}
                  </Button>
                  <Button
                    onClick={handleResendOTP}
                    variant="outline"
                    className="w-full bg-transparent"
                    size="sm"
                    disabled={isGeneratingOTP}
                  >
                    {isGeneratingOTP ? "Sending..." : "Resend OTP"}
                  </Button>
                </>
              ) : (
                <Button onClick={handleResendOTP} className="w-full bg-transparent" size="lg" variant="outline">
                  {isGeneratingOTP ? "Sending..." : "Resend OTP"}
                </Button>
              )}
            </div>

            <Button onClick={() => setCurrentStep("enter_transfer_details")} variant="outline" className="w-full">
              {t.back}
            </Button>
          </div>
        )

      case "enter_amount":
        return (
          <div className="space-y-6">
            <div className="text-center">
              <DollarSign className="h-12 w-12 mx-auto text-green-600 mb-4" />
              <h2 className="text-xl font-bold text-gray-900">{t.enterAmount}</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Enter the amount</label>
                <Input
                  type="number"
                  placeholder={t.enterAmountPlaceholder}
                  value={withdrawalAmount}
                  onChange={(e) => setWithdrawalAmount(e.target.value)}
                  className="text-center text-xl"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <div className="text-sm text-gray-600">OTP sent to your registered mobile number</div>
                <div className="text-lg font-medium text-blue-700">{phoneNumber}</div>
                {!otpExpired ? (
                  <div className="text-xs text-gray-500">
                    {t.expiresIn} {otpTimer}s
                  </div>
                ) : (
                  <div className="text-xs text-red-500 font-medium">OTP Expired</div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Enter the new OTP</label>
                <Input
                  placeholder={t.enterOtp}
                  value={enteredOTP}
                  onChange={(e) => setEnteredOTP(e.target.value.slice(0, 6))}
                  className="text-center text-xl font-mono"
                  maxLength={6}
                  disabled={otpExpired}
                />
              </div>

              <div className="space-y-2">
                {!otpExpired ? (
                  <>
                    <Button
                      onClick={() => {
                        console.log("[v0] Confirm OTP button clicked!")
                        handleWithdrawal()
                      }}
                      disabled={enteredOTP.length !== 6 || !withdrawalAmount}
                      className={`w-full ${enteredOTP.length === 6 && withdrawalAmount ? "bg-blue-600 hover:bg-blue-700" : ""}`}
                      size="lg"
                    >
                      Confirm OTP
                    </Button>
                    <Button
                      onClick={handleResendOTP}
                      variant="outline"
                      className="w-full bg-transparent"
                      size="sm"
                      disabled={isGeneratingOTP}
                    >
                      {isGeneratingOTP ? "Sending..." : "Resend OTP"}
                    </Button>
                  </>
                ) : (
                  <Button onClick={handleResendOTP} className="w-full bg-transparent" size="lg" variant="outline">
                    Resend OTP
                  </Button>
                )}
              </div>
            </div>

            <Button onClick={() => setCurrentStep("select_account")} variant="outline" className="w-full">
              {t.back}
            </Button>
          </div>
        )

      case "withdrawal_confirmation":
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900">Confirm Withdrawal</h2>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
              <p className="text-lg font-semibold text-gray-900">Withdrawal Details</p>
              <p className="text-gray-700">Amount: ₹{withdrawalAmount}</p>
              <p className="text-gray-700">Account: {transaction?.account}</p>
              <p className="text-gray-700">Transaction Fee: ₹0</p>
              <p className="text-lg font-bold text-gray-900">Total: ₹{withdrawalAmount}</p>
            </div>

            <div className="space-y-2">
              <Button onClick={handleFinalWithdrawal} className="w-full" size="lg">
                {t.confirmWithdrawal}
              </Button>
              <Button
                onClick={() => setCurrentStep("select_transaction")}
                variant="outline"
                className="w-full"
                size="lg"
              >
                Cancel
              </Button>
            </div>
          </div>
        )

      case "processing":
        return (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-6" />
            <h2 className="text-xl font-bold text-gray-900">{t.processing}</h2>
            <p className="text-gray-600">{t.pleaseWait}</p>
          </div>
        )

      case "collect_cash":
        return (
          <div className="text-center space-y-6">
            <CheckCircle className="h-16 w-16 mx-auto text-green-600" />
            <h2 className="text-xl font-bold text-gray-900">
              {transaction?.type === "transfer" ? t.transferSuccessful : t.transactionSuccessful}
            </h2>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              {transaction?.type === "transfer" ? (
                <div>
                  <p className="font-medium text-green-800">{t.moneyTransferred}</p>
                  <p className="text-sm text-green-600 mt-1">
                    ₹{transaction?.amount} to {transaction?.recipientName}
                  </p>
                  <p className="text-xs text-green-600">Account: {transaction?.recipientAccount}</p>
                </div>
              ) : (
                <div>
                  <p className="font-medium text-green-800">
                    {t.collectCash} ₹{transaction?.amount}
                  </p>
                  <p className="text-sm text-green-600 mt-1">{t.countMoney}</p>
                </div>
              )}
            </div>
            <Button onClick={() => setCurrentStep("receipt")} className="w-full" size="lg">
              {t.continue}
            </Button>
          </div>
        )

      case "receipt":
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-center text-gray-900">{t.transactionReceipt}</h2>
            <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">{t.transaction}</span>
                <span className="capitalize text-gray-900">{transaction?.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t.amount}</span>
                <span className="text-gray-900">₹{transaction?.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t.account}</span>
                <span className="capitalize text-gray-900">{transaction?.account}</span>
              </div>
              {transaction?.type === "transfer" && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">To Account:</span>
                    <span className="font-mono text-gray-900">{transaction?.recipientAccount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Recipient:</span>
                    <span className="text-gray-900">{transaction?.recipientName}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">{t.qrngOtpUsed}</span>
                <span className="font-mono text-gray-900">{transaction?.otp}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t.status}</span>
                <span className="text-green-600 font-medium">{t.verified}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Button variant="outline" onClick={() => setCurrentStep("complete")}>
                {t.noReceipt}
              </Button>
              <Button onClick={() => setCurrentStep("complete")}>{t.printReceipt}</Button>
            </div>
          </div>
        )

      case "complete":
        return (
          <div className="text-center space-y-6">
            <CheckCircle className="h-16 w-16 mx-auto text-green-600" />
            <h2 className="text-xl font-bold text-gray-900">{t.transactionComplete}</h2>
            <p className="text-gray-600">{t.takeCard}</p>
            <Button onClick={resetATM} className="w-full" size="lg">
              {t.takeCardExit}
            </Button>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="flex gap-8 w-full max-w-4xl">
        {/* ATM Interface */}
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Shield className="h-6 w-6 text-blue-600" />
              <Badge variant="secondary" className="flex items-center gap-1">
                <Zap className="h-3 w-3" />
                {t.qrngSecured}
              </Badge>
            </div>
            <CardTitle className="text-gray-900">Quantum Secure ATM</CardTitle>
            <CardDescription className="text-gray-600">{t.enhancedWith}</CardDescription>
          </CardHeader>
          <CardContent className="min-h-[400px] flex flex-col justify-center">{renderATMStep()}</CardContent>
        </Card>

        {/* Mobile Interface */}
        {renderMobileInterface()}
      </div>
    </div>
  )
}
