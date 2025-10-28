import { CheckoutLinkProps } from "./types";
import axios from "axios";
import crypto from "crypto";

// ****************************************************
const FAWRY_API_URLS = {
  production: "https://atfawry.com/fawrypay-api/api/payments/init",
  staging: "https://atfawry.fawrystaging.com/fawrypay-api/api/payments/init",
};
// ****************************************************

function generateMerchantRefNum(): string {
  // Random reference number generation (consider using crypto.randomBytes for better security)
  const minRefNum = 6600000000;
  const maxRefNum = 6699999999;
  return (
    Math.floor(Math.random() * (maxRefNum - minRefNum + 1)) + minRefNum
  ).toString();
}
// ****************************************************

function validateInput(data: CheckoutLinkProps): string | boolean {
  if (!data.mode) {
    return "Mode Environment is required (production / staging)";
  }
  if (!data.merchantCode || !data.secureKey) {
    return "Merchant code and secure key are required";
  }
  if (!data.customerProfileId) {
    return "Valid `customerProfileId` is required";
  }
  // if (!data.customerEmail || !data.customerEmail.includes("@")) {
  //   return "Valid email is required";
  // }
  if (!data.items || data.items.length === 0) {
    return "At least one item is required";
  }
  try {
    data.items.map((item, index) => {
      if (!item.itemId) {
        throw `'itemId' in item ${index + 1} is required`;
      }
      if (!item.price) {
        throw `'price' in item ${index + 1} is required`;
      }
      if (!item.quantity) {
        throw `'quantity' in item ${index + 1} is required`;
      }
    });
  } catch(error : any) {
    return error
  }

  if (!data.returnUrl) {
    return "Return URL is required";
  }
  return false;
}

export async function checkoutLink(paymentData: CheckoutLinkProps) {
  const validate = validateInput(paymentData);
  if (validate) {
    return validate;
  }

  const merchantCode: string = paymentData.merchantCode;
  const secureKey: string = paymentData.secureKey;

  const merchantRefNum = generateMerchantRefNum();

  // ****************************************************
  const itemsString = paymentData.items
    .map((item) => `${item.itemId}${item.quantity}${item.price.toFixed(2)}`)
    .join("");
  const string: string = `${merchantCode}${merchantRefNum}${paymentData.customerProfileId}${paymentData.returnUrl}${itemsString}${secureKey}`;

  const signature: string = crypto
    .createHash("sha256")
    .update(string)
    .digest("hex");

  // ****************************************************
  const buildChargeRequest = () => {
    const chargeRequest = {
      merchantCode,
      merchantRefNum,
      customerMobile: paymentData.customerMobile,
      customerEmail: paymentData.customerEmail,
      customerName: paymentData.customerName,
      customerProfileId: paymentData.customerProfileId,
      paymentExpiry: paymentData.paymentExpiry || "1631138400000",
      language: paymentData.language || "en-gb",
      chargeItems: paymentData.items.map((item) => ({
        ...item,
        price: item.price.toFixed(2),
      })),
      returnUrl: paymentData.returnUrl,
      authCaptureModePayment: false,
      signature,
    };
    return chargeRequest;
  };
  // ********************************************************************************

  let redirectUrl: any;
  try {
    const response = await axios.post(
      FAWRY_API_URLS[paymentData.mode],
      buildChargeRequest()
    );
    redirectUrl = response.data;
  } catch (error) {
    console.error("FawryPay API Error:", error);
    throw new Error(`Payment request failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return redirectUrl;
}
