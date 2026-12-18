
import { createHmac, randomBytes } from "node:crypto";
import { paisaToRupees } from "../../utils/money.util.js";

const QR_PATH =
  "/merchant/merchantDetailsForThirdParty/thirdPartyDynamicQrDownload";

const STATUS_PATH =
  "/merchant/merchantDetailsForThirdParty/thirdPartyDynamicQrGetStatus";

const FONEPAY_ENDPOINTS = {
  production: "https://merchantapi.fonepay.com/api",
  uat: "https://uat-new-merchant-api.fonepay.com/api",
};

type FonepayConfig = {
  baseUrl: string;
  merchantCode: string;
  username: string;
  password: string;
  secretKey: string;
};

type FonepayQrResponse = {
  success?: boolean;
  status?: string;
  statusCode?: number;
  message?: string;
  qrMessage?: string;
  thirdpartyQrWebSocketUrl?: string;
};

type FonepayStatusResponse = {
  prn?: string;
  merchantCode?: string;
  paymentStatus?: string;
  fonepayTraceId?: string | number;
};

export class FonepayPreflightError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FonepayPreflightError";
  }
}


export function getFonepayConfig(): FonepayConfig | null {
  const {
    FONEPAY_BASE_URL,
    FONEPAY_ENV,
    FONEPAY_MERCHANT_CODE,
    FONEPAY_USERNAME,
    FONEPAY_PASSWORD,
    FONEPAY_SECRET_KEY,
  } = process.env;

  if (
    !FONEPAY_MERCHANT_CODE?.trim() ||
    !FONEPAY_USERNAME?.trim() ||
    !FONEPAY_PASSWORD?.trim() ||
    !FONEPAY_SECRET_KEY?.trim()
  ) {
    return null;
  }

  const mode = FONEPAY_ENV?.trim().toLowerCase() || "uat";
  if (mode !== "production" && mode !== "uat") return null;
  const baseUrl = (FONEPAY_BASE_URL?.trim() || FONEPAY_ENDPOINTS[mode]).replace(/\/+$/, "");

  const url = URL.parse(baseUrl);
  if (!url || url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
    return null;
  }

  return {
    baseUrl,
    merchantCode: FONEPAY_MERCHANT_CODE,
    username: FONEPAY_USERNAME,
    password: FONEPAY_PASSWORD,
    secretKey: FONEPAY_SECRET_KEY,
  };
}




function signMessage(secretKey: string, message: string): string {
  return createHmac("sha512", secretKey)
    .update(message, "utf8")
    .digest("hex");
}

export function createFonepayPrn(): string {
  // Generate a unique 23-character payment reference.
  return `G24${randomBytes(10).toString("hex").toUpperCase()}`;
}

type FonepayOperation = "QR_GENERATION" | "PAYMENT_STATUS";

async function postJson<T>(operation: FonepayOperation, url: string, payload: Record<string, string>): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });

  let result: unknown;

  try {
    result = await response.json();
  } catch {
    throw new Error(
      `Fonepay returned a non-JSON response (HTTP ${response.status})`
    );
  }

  if (
    process.env.NODE_ENV === "development" &&
    typeof result === "object" &&
    result !== null
  ) {
    const data = result as Record<string, unknown>;

    console.error("[Fonepay response diagnostic]", {
      operation,
      httpStatus: response.status,
      statusCode: data.statusCode,
      errorCode: data.errorCode,
      documentation: data.documentation,
      message: data.message,
      isSuccess: data.isSuccess,
      success: data.success,
      status: data.status,
      paymentStatus: data.paymentStatus,
    });
  }

  if (!response.ok) {
    console.error("[Fonepay HTTP error]", {
      operation,
      status: response.status,
      statusText: response.statusText,
    });

    throw new Error(`Fonepay request failed with HTTP ${response.status}`);
  }

  return result as T;
}


export type GeneratedFonepayQr = {
  prn: string;
  amount: string;
  qrMessage: string;
  websocketUrl?: string;
};

function prepareFonepayQrRequest(
  config: FonepayConfig,
  prn: string,
  amountPaisa: number,
  remarks1: string,
): { amount: string; payload: Record<string, string> } {
  try {
    if (!remarks1 || remarks1.length > 25) {
      throw new Error("Fonepay remarks1 must contain 1 to 25 characters");
    }

    if (!prn || prn.length > 25) {
      throw new Error("Invalid Fonepay PRN");
    }

    const amount = paisaToRupees(amountPaisa);
    const remarks2 = "";
    const signatureMessage = [
      amount,
      prn,
      config.merchantCode,
      remarks1,
      remarks2,
    ].join(",");
    const dataValidation = signMessage(config.secretKey, signatureMessage);

    return {
      amount,
      payload: {
        amount,
        prn,
        merchantCode: config.merchantCode,
        remarks1,
        remarks2,
        dataValidation,
        username: config.username,
        password: config.password,
      },
    };
  } catch (error) {
    throw new FonepayPreflightError(
      error instanceof Error ? error.message : "Fonepay request validation failed",
    );
  }
}

export async function generateFonepayQr(config: FonepayConfig, prn: string, amountPaisa: number, remarks1: string): Promise<GeneratedFonepayQr> {
  const { amount, payload } = prepareFonepayQrRequest(
    config,
    prn,
    amountPaisa,
    remarks1,
  );

  const result = await postJson<FonepayQrResponse>(
    "QR_GENERATION",
    `${config.baseUrl}${QR_PATH}`,
    payload,
  );

  if (result.success !== true ||
    result.status !== "CREATED" ||
    result.statusCode !== 201 ||
    typeof result.qrMessage !== "string" ||
    result.qrMessage.trim().length === 0
  ) {
    throw new Error("Fonepay did not return a valid QR code");
  }

  return {
    prn,
    amount,
    qrMessage: result.qrMessage,
    websocketUrl: result.thirdpartyQrWebSocketUrl,
  };
}

export async function checkFonepayStatus(prn: string) {
  const config = getFonepayConfig();
  if (!config) throw new Error("Fonepay merchant settings are unavailable");

  if (!/^G24[A-F0-9]{20}$/.test(prn)) {
    throw new Error("Invalid Fonepay PRN");
  }

  const signatureMessage = `${prn},${config.merchantCode}`;

  const dataValidation = signMessage(
    config.secretKey,
    signatureMessage
  );

  if (process.env.NODE_ENV === "development") {
    console.log("[Fonepay status request diagnostic]", {
      prn,
      merchantCode: config.merchantCode,
      signatureMessage,
      signatureMessageLength: signatureMessage.length,
      dataValidationGenerated: Boolean(dataValidation),
    });
  }

  const result = await postJson<FonepayStatusResponse>(
     "PAYMENT_STATUS",
     `${config.baseUrl}${STATUS_PATH}`,
    {
      prn,
      merchantCode: config.merchantCode,
      dataValidation,
      username: config.username,
      password: config.password,
    }
  );

  // Reject a response that refers to a different payment.
  if (
    result.prn !== prn ||
    result.merchantCode !== config.merchantCode
  ) {
    throw new Error("Fonepay returned mismatched transaction details");
  }

  const status = result.paymentStatus?.toLowerCase();

  if (status !== "success" && status !== "failed" && status !== "pending" && status !== "expired") {
    throw new Error("Fonepay returned an unknown payment status");
  }

  if (
    status === "success" &&
    (result.fonepayTraceId === undefined ||
      result.fonepayTraceId === null ||
      String(result.fonepayTraceId).trim() === "")
  ) {
    throw new Error("Fonepay success response is missing transaction ID");
  }

  return {
    prn,
    paymentStatus: status,
    transactionId:
      result.fonepayTraceId == null
        ? null
        : String(result.fonepayTraceId),
  };
}
