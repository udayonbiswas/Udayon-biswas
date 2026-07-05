import React, { useState, useEffect } from "react";
import {
  Users,
  CheckCircle2,
  XCircle,
  Wallet,
  Settings,
  MessageSquare,
  Search,
  Check,
  X,
  Send,
  HelpCircle,
  Edit2,
  DollarSign,
  UserCheck,
  AlertCircle,
  TrendingUp,
  Award,
  ArrowRightLeft,
  Trash2,
  Plus
} from "lucide-react";
import {
  AffiliateConfig,
  AffiliateWithdrawal,
  AffiliateTransaction,
  AffiliateMessage,
  User as UserType,
  WithdrawalMethod
} from "../types";
import { supabase } from "../lib/supabase";

const sendAffiliateEmail = async (to: string, subject: string, html: string) => {
  if (!to) return;
  try {
    const response = await fetch("/api/send-email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ to, subject, html }),
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      console.warn("SMTP email notification warning:", errData.error || "Unknown error");
    }
  } catch (error) {
    console.error("Failed to send affiliate email notification:", error);
  }
};

const getProfileUpdateTemplate = (
  fullName: string,
  changes: { field: string; oldVal: string; newVal: string }[]
) => {
  const tableRows = changes
    .map(
      (c) => `
    <tr>
      <td style="padding: 12px 10px; border-bottom: 1px solid #edf2f7; font-size: 14px; font-weight: bold; color: #4a5568;">${c.field}</td>
      <td style="padding: 12px 10px; border-bottom: 1px solid #edf2f7; font-size: 13px; color: #718096; text-decoration: line-through;">${c.oldVal}</td>
      <td style="padding: 12px 10px; border-bottom: 1px solid #edf2f7; font-size: 14px; font-weight: bold; color: #10b981; background-color: #f0fff4;">${c.newVal}</td>
    </tr>
  `
    )
    .join("");

  return `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
      <div style="background-color: #4f46e5; padding: 24px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 22px; font-weight: 800; letter-spacing: 0.5px;">Buy A to Z Affiliate Network</h1>
        <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px;">Profile Adjustment Notification</p>
      </div>
      <div style="padding: 30px; background-color: white; color: #2d3748;">
        <p style="font-size: 16px; font-weight: bold; margin-top: 0;">প্রিয় ${fullName || "অ্যাফিলিয়েট পার্টনার"},</p>
        <p style="font-size: 14px; line-height: 1.6; color: #4a5568;">
          আপনার অ্যাফিলিয়েট প্রোফাইলে অ্যাডমিন কর্তৃক কিছু তথ্য আপডেট করা হয়েছে। নিচে আপডেটের বিস্তারিত বিবরণ দেওয়া হলো:
        </p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; text-align: left;">
          <thead>
            <tr style="background-color: #f7fafc;">
              <th style="padding: 12px 10px; border-bottom: 2px solid #e2e8f0; font-size: 12px; text-transform: uppercase; color: #a0aec0;">অপশন (Field)</th>
              <th style="padding: 12px 10px; border-bottom: 2px solid #e2e8f0; font-size: 12px; text-transform: uppercase; color: #a0aec0;">পূর্ববর্তী (Old Value)</th>
              <th style="padding: 12px 10px; border-bottom: 2px solid #e2e8f0; font-size: 12px; text-transform: uppercase; color: #a0aec0;">নতুন (New Value)</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
        
        <p style="font-size: 14px; line-height: 1.6; color: #4a5568; margin-top: 24px;">
          কোনো জিজ্ঞাসা থাকলে দয়া করে আমাদের সাপোর্ট সেকশন অথবা এডমিনের সাথে যোগাযোগ করুন। Buy A to Z-এর সাথে থাকার জন্য ধন্যবাদ!
        </p>
        
        <div style="margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px; text-align: center;">
          <a href="${window.location.origin}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; font-size: 14px; font-weight: bold; border-radius: 6px; display: inline-block;">অ্যাফিলিয়েট ড্যাশবোর্ড ভিজিট করুন</a>
        </div>
      </div>
      <div style="background-color: #f7fafc; padding: 20px; text-align: center; font-size: 11px; color: #a0aec0; border-top: 1px solid #edf2f7;">
        <p style="margin: 0;">© ${new Date().getFullYear()} Buy A to Z. All rights reserved.</p>
        <p style="margin: 4px 0 0;">এটি একটি সিস্টেম জেনারেটেড অটোমেটিক ইমেইল। দয়া করে এই মেইলে রিপ্লাই করবেন না।</p>
      </div>
    </div>
  `;
};

const getApplicantApprovalTemplate = (fullName: string, affiliateCode: string) => {
  return `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
      <div style="background-color: #10b981; padding: 24px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 22px; font-weight: 800; letter-spacing: 0.5px;">আবেদন অনুমোদিত হয়েছে! 🎉</h1>
        <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px;">Welcome to Buy A to Z Affiliate Network</p>
      </div>
      <div style="padding: 30px; background-color: white; color: #2d3748;">
        <p style="font-size: 16px; font-weight: bold; margin-top: 0;">প্রিয় ${fullName || "অ্যাফিলিয়েট পার্টনার"},</p>
        <p style="font-size: 14px; line-height: 1.6; color: #4a5568;">
          অত্যন্ত আনন্দের সাথে জানাচ্ছি যে, <strong>Buy A to Z</strong>-এ আপনার পেশকৃত অ্যাফিলিয়েট পার্টনারশিপ আবেদনটি সফলভাবে পর্যালোচনা করে অনুমোদন করা হয়েছে!
        </p>
        
        <div style="background-color: #f0fff4; border-left: 4px solid #10b981; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <h4 style="margin: 0 0 5px; font-size: 14px; color: #065f46;">আপনার অ্যাফিলিয়েট কোড:</h4>
          <span style="font-size: 24px; font-weight: 900; letter-spacing: 1.5px; color: #065f46; font-family: monospace;">${affiliateCode}</span>
        </div>

        <h3 style="font-size: 15px; font-weight: bold; color: #2d3748; margin-top: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">কিভাবে কাজ শুরু করবেন?</h3>
        <ul style="font-size: 13px; line-height: 1.7; color: #4a5568; padding-left: 20px;">
          <li style="margin-bottom: 8px;"><strong>অর্ডারের মাধ্যমে ইনকাম:</strong> শপ থেকে যেকোনো প্রোডাক্টের অর্ডার করার সময় চেকআউট পেজে আপনার রেফারেল কোড ব্যবহার করুন এবং সফল ডেলিভারির পর আকর্ষণীয় কমিশন অর্জন করুন।</li>
          <li style="margin-bottom: 8px;"><strong>রেফারের মাধ্যমে ইনকাম:</strong> আপনার রেফার লিংকটি বন্ধুদের সাথে শেয়ার করুন, তারা একাউন্ট খুললেই পেয়ে যাবেন রেফারেল ক্যাশ রিওয়ার্ড।</li>
          <li style="margin-bottom: 8px;"><strong>সহজ ক্যাশআউট:</strong> আপনার ওয়ালেটে টাকা জমা হওয়া মাত্রই বিকাশ, নগদ, রকেট অথবা ব্যাংক অ্যাকাউন্টের মাধ্যমে উইথড্র রিকোয়েস্ট করুন।</li>
        </ul>
        
        <div style="margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px; text-align: center;">
          <a href="${window.location.origin}" style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; font-size: 14px; font-weight: bold; border-radius: 6px; display: inline-block;">ড্যাশবোর্ডে লগইন করুন</a>
        </div>
      </div>
      <div style="background-color: #f7fafc; padding: 20px; text-align: center; font-size: 11px; color: #a0aec0; border-top: 1px solid #edf2f7;">
        <p style="margin: 0;">© ${new Date().getFullYear()} Buy A to Z. All rights reserved.</p>
      </div>
    </div>
  `;
};

const getApplicantRejectionTemplate = (fullName: string) => {
  return `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
      <div style="background-color: #ef4444; padding: 24px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 22px; font-weight: 800; letter-spacing: 0.5px;">আবেদন বাতিল সংক্রান্ত বিজ্ঞপ্তি</h1>
        <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px;">Affiliate Partnership Application Status</p>
      </div>
      <div style="padding: 30px; background-color: white; color: #2d3748;">
        <p style="font-size: 16px; font-weight: bold; margin-top: 0;">প্রিয় ${fullName || "আবেদনকারী"},</p>
        <p style="font-size: 14px; line-height: 1.6; color: #4a5568;">
          দুঃখের সাথে জানাচ্ছি যে, আমাদের এডমিন প্যানেল কর্তৃক আপনার অ্যাফিলিয়েট পার্টনারশিপ আবেদনটি এই মুহূর্তে বাতিল করা হয়েছে।
        </p>
        <p style="font-size: 14px; line-height: 1.6; color: #4a5568;">
          সাধারণত ভুল তথ্য, অসম্পূর্ণ প্রোফাইল অথবা অপর্যাপ্ত বিবরণের কারণে আবেদন বাতিল হয়ে থাকে। আপনি আপনার প্রোফাইল তথ্য সংশোধন করে পুনরায় আবেদন করার সুযোগ পাবেন।
        </p>
        <p style="font-size: 14px; line-height: 1.6; color: #4a5568;">
          যেকোনো জিজ্ঞাসা বা সাহায্যের প্রয়োজনে দয়া করে আমাদের কাস্টমার সাপোর্টে যোগাযোগ করুন।
        </p>
        
        <div style="margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px; text-align: center;">
          <a href="${window.location.origin}" style="background-color: #ef4444; color: white; padding: 12px 24px; text-decoration: none; font-size: 14px; font-weight: bold; border-radius: 6px; display: inline-block;">পুনরায় আবেদন করুন</a>
        </div>
      </div>
      <div style="background-color: #f7fafc; padding: 20px; text-align: center; font-size: 11px; color: #a0aec0; border-top: 1px solid #edf2f7;">
        <p style="margin: 0;">© ${new Date().getFullYear()} Buy A to Z. All rights reserved.</p>
      </div>
    </div>
  `;
};

const getWithdrawalApprovalTemplate = (fullName: string, wdId: string, amount: number, method: string, note: string) => {
  return `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
      <div style="background-color: #10b981; padding: 24px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 22px; font-weight: 800; letter-spacing: 0.5px;">পেমেন্ট সফলভাবে পাঠানো হয়েছে! 💸✅</h1>
        <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px;">Cashout Withdrawal Succeeded</p>
      </div>
      <div style="padding: 30px; background-color: white; color: #2d3748;">
        <p style="font-size: 16px; font-weight: bold; margin-top: 0;">প্রিয় ${fullName || "অ্যাফিলিয়েট পার্টনার"},</p>
        <p style="font-size: 14px; line-height: 1.6; color: #4a5568;">
          আনন্দের সাথে জানাচ্ছি যে, আপনার ক্যাশআউট রিকোয়েস্টটি এডমিন প্যানেল কর্তৃক অনুমোদিত হয়েছে এবং কাঙ্ক্ষিত অর্থ আপনার একাউন্টে পাঠানো হয়েছে!
        </p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; text-align: left; background-color: #f0fff4; border-radius: 8px; overflow: hidden; border: 1px solid #c6f6d5;">
          <tbody>
            <tr>
              <td style="padding: 12px 15px; border-bottom: 1px solid #c6f6d5; font-size: 13px; font-weight: bold; color: #1c5230; width: 140px;">ক্যাশআউট আইডি</td>
              <td style="padding: 12px 15px; border-bottom: 1px solid #c6f6d5; font-size: 13px; font-weight: bold; color: #1c5230; font-family: monospace;">${wdId}</td>
            </tr>
            <tr>
              <td style="padding: 12px 15px; border-bottom: 1px solid #c6f6d5; font-size: 13px; font-weight: bold; color: #1c5230;">পেমেন্টকৃত পরিমাণ</td>
              <td style="padding: 12px 15px; border-bottom: 1px solid #c6f6d5; font-size: 18px; font-weight: bold; color: #10b981;">৳${amount.toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 12px 15px; border-bottom: 1px solid #c6f6d5; font-size: 13px; font-weight: bold; color: #1c5230;">মেথড</td>
              <td style="padding: 12px 15px; border-bottom: 1px solid #c6f6d5; font-size: 13px; font-weight: bold; color: #1c5230; text-transform: uppercase;">${method}</td>
            </tr>
            <tr>
              <td style="padding: 12px 15px; font-size: 13px; font-weight: bold; color: #1c5230;">পেমেন্ট ট্রানজেকশন/নোট</td>
              <td style="padding: 12px 15px; font-size: 13px; font-weight: bold; color: #1c5230;">${note || "N/A"}</td>
            </tr>
          </tbody>
        </table>
        
        <p style="font-size: 14px; line-height: 1.6; color: #4a5568; margin-top: 24px;">
          আমাদের সাথে যুক্ত থেকে নিয়মিত ইনকাম করতে থাকুন! শুভকামনা রইল আপনার অ্যাফিলিয়েট মার্কেটিং জার্নির জন্য।
        </p>
      </div>
      <div style="background-color: #f7fafc; padding: 20px; text-align: center; font-size: 11px; color: #a0aec0; border-top: 1px solid #edf2f7;">
        <p style="margin: 0;">© ${new Date().getFullYear()} Buy A to Z. All rights reserved.</p>
      </div>
    </div>
  `;
};

const getWithdrawalRejectionTemplate = (fullName: string, wdId: string, amount: number, note: string) => {
  return `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
      <div style="background-color: #ef4444; padding: 24px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 22px; font-weight: 800; letter-spacing: 0.5px;">ক্যাশআউট পেমেন্ট অনুরোধ বাতিল করা হয়েছে</h1>
        <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px;">Cashout Request Declined</p>
      </div>
      <div style="padding: 30px; background-color: white; color: #2d3748;">
        <p style="font-size: 16px; font-weight: bold; margin-top: 0;">প্রিয় ${fullName || "অ্যাফিলিয়েট পার্টনার"},</p>
        <p style="font-size: 14px; line-height: 1.6; color: #4a5568;">
          দুঃখের সাথে জানাচ্ছি যে, আপনার ক্যাশআউট রিকোয়েস্টটি (আইডি: ${wdId}) এই মুহূর্তে বাতিল করা হয়েছে।
        </p>
        
        <div style="background-color: #fee2e2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <h4 style="margin: 0 0 5px; font-size: 13px; color: #991b1b;">বাতিল করার কারণ/এডমিন নোট:</h4>
          <p style="margin: 0; font-size: 13px; color: #991b1b;">${note || "কোনো কারণ উল্লেখ করা হয়নি।"}</p>
        </div>

        <p style="font-size: 14px; line-height: 1.6; color: #4a5568;">
          উত্তোলনের মোট পরিমাণ <strong>৳${amount.toLocaleString()}</strong> আপনার ওয়ালেটে পুনরায় রিফান্ড করে দেওয়া হয়েছে। দয়া করে এডমিন নোটটি পড়ে পেমেন্ট ডিটেইলস সংশোধন পূর্বক পুনরায় রিকোয়েস্ট করুন।
        </p>
      </div>
      <div style="background-color: #f7fafc; padding: 20px; text-align: center; font-size: 11px; color: #a0aec0; border-top: 1px solid #edf2f7;">
        <p style="margin: 0;">© ${new Date().getFullYear()} Buy A to Z. All rights reserved.</p>
      </div>
    </div>
  `;
};

interface AdminAffiliatePanelProps {
  users: UserType[];
  affiliateConfig: AffiliateConfig;
  affiliateProfiles: Record<string, any>;
  affiliateWithdrawals: AffiliateWithdrawal[];
  affiliateTransactions: AffiliateTransaction[];
  affiliateMessages: AffiliateMessage[];
  updateAffiliateConfig: (config: AffiliateConfig) => Promise<void>;
  updateAffiliateProfiles: (profiles: Record<string, any>) => Promise<void>;
  updateAffiliateWithdrawals: (withdrawals: AffiliateWithdrawal[]) => Promise<void>;
  updateAffiliateTransactions: (transactions: AffiliateTransaction[]) => Promise<void>;
  updateAffiliateMessages: (messages: AffiliateMessage[]) => Promise<void>;
  addAffiliateNotification?: (
    userId: string,
    title: string,
    message: string,
    type: "referral" | "bonus" | "withdrawal" | "commission" | "profile_update" | "system",
    details?: any
  ) => Promise<void>;
}

export const AdminAffiliatePanel: React.FC<AdminAffiliatePanelProps> = ({
  users,
  affiliateConfig,
  affiliateProfiles,
  affiliateWithdrawals,
  affiliateTransactions,
  affiliateMessages,
  updateAffiliateConfig,
  updateAffiliateProfiles,
  updateAffiliateWithdrawals,
  updateAffiliateTransactions,
  updateAffiliateMessages,
  addAffiliateNotification
}) => {
  const [activeTab, setActiveTab] = useState<"config" | "applicants" | "withdrawals" | "support" | "all">("applicants");

  // Local States for Config tab
  const [configEnabled, setConfigEnabled] = useState(affiliateConfig?.isEnabled ?? true);
  const [configReferral, setConfigReferral] = useState(affiliateConfig?.referralRewardAmount ?? 100);
  const [configCommission, setConfigCommission] = useState(affiliateConfig?.commissionPercentage ?? 5);
  const [configMinWithdrawal, setConfigMinWithdrawal] = useState(affiliateConfig?.minimumWithdrawal ?? 500);

  // Local States for Payout Methods
  const [methods, setMethods] = useState<WithdrawalMethod[]>(() => {
    return affiliateConfig?.withdrawalMethods || [
      { id: "bkash", name: "bKash", isEnabled: true, placeholder: "বিকাশ নম্বর দিন" },
      { id: "nagad", name: "Nagad", isEnabled: true, placeholder: "নগদ নম্বর দিন" },
      { id: "rocket", name: "Rocket", isEnabled: true, placeholder: "রকেট নম্বর দিন" },
      { id: "bank", name: "Bank Transfer", isEnabled: true, placeholder: "ব্যাংক অ্যাকাউন্ট নাম, অ্যাকাউন্ট টাইপ, রাউটিং ও ব্যাংক ব্রাঞ্চ ডিটেইলস" },
    ];
  });

  const [editingMethodId, setEditingMethodId] = useState<string | null>(null);
  const [methodName, setMethodName] = useState("");
  const [methodPlaceholder, setMethodPlaceholder] = useState("");
  const [methodIdInput, setMethodIdInput] = useState("");

  const configMethodsString = affiliateConfig?.withdrawalMethods ? JSON.stringify(affiliateConfig.withdrawalMethods) : "";
  useEffect(() => {
    if (affiliateConfig?.withdrawalMethods) {
      setMethods(affiliateConfig.withdrawalMethods);
    }
  }, [configMethodsString]);

  // Helper to instantly save methods to cloud
  const updateMethodsInConfig = async (newMethods: WithdrawalMethod[]) => {
    setMethods(newMethods);
    try {
      const updatedConfig: AffiliateConfig = {
        isEnabled: configEnabled,
        referralRewardAmount: Number(configReferral),
        commissionPercentage: Number(configCommission),
        minimumWithdrawal: Number(configMinWithdrawal),
        withdrawalMethods: newMethods
      };
      await updateAffiliateConfig(updatedConfig);
    } catch (err: any) {
      alert("❌ পেমেন্ট মেথড আপডেট করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  // Toggle dynamic payment method
  const handleToggleMethod = async (id: string) => {
    const updated = methods.map(m => m.id === id ? { ...m, isEnabled: !m.isEnabled } : m);
    await updateMethodsInConfig(updated);
    showToast(`মেথডটির সক্রিয়তা পরিবর্তন করা হয়েছে!`, "success");
  };

  // Add or Edit form submission
  const handleSaveMethodForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!methodName.trim()) {
      alert("মেথডের নাম দেওয়া বাধ্যতামূলক!");
      return;
    }

    if (editingMethodId) {
      // Edit mode
      const updated = methods.map(m => m.id === editingMethodId ? { 
        ...m, 
        name: methodName.trim(), 
        placeholder: methodPlaceholder.trim() 
      } : m);
      await updateMethodsInConfig(updated);
      setEditingMethodId(null);
      setMethodName("");
      setMethodPlaceholder("");
      setMethodIdInput("");
      showToast(`পেমেন্ট মেথড "${methodName}" সফলভাবে আপডেট করা হয়েছে!`, "success");
    } else {
      // Add mode
      const newId = methodIdInput.trim().toLowerCase() || methodName.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
      if (!newId) return;

      if (methods.some(m => m.id === newId)) {
        alert("এই আইডি বা নামের পেমেন্ট মেথড ইতিমধ্যে বিদ্যমান রয়েছে!");
        return;
      }

      const newMethod: WithdrawalMethod = {
        id: newId,
        name: methodName.trim(),
        isEnabled: true,
        placeholder: methodPlaceholder.trim() || `${methodName.trim()} বিবরণ লিখুন`
      };

      const updated = [...methods, newMethod];
      await updateMethodsInConfig(updated);
      setMethodName("");
      setMethodPlaceholder("");
      setMethodIdInput("");
      showToast(`নতুন পেমেন্ট মেথড "${methodName}" সফলভাবে যুক্ত করা হয়েছে!`, "success");
    }
  };

  const handleEditMethodClick = (m: WithdrawalMethod) => {
    setEditingMethodId(m.id);
    setMethodName(m.name);
    setMethodPlaceholder(m.placeholder || "");
    setMethodIdInput(m.id);
  };

  const handleCancelMethodEdit = () => {
    setEditingMethodId(null);
    setMethodName("");
    setMethodPlaceholder("");
    setMethodIdInput("");
  };

  const handleDeleteMethod = async (id: string) => {
    if (confirm("আপনি কি নিশ্চিতভাবে এই পেমেন্ট মেথডটি ডিলিট করতে চান?")) {
      const updated = methods.filter(m => m.id !== id);
      await updateMethodsInConfig(updated);
      showToast(`পেমেন্ট মেথডটি ডিলিট করা হয়েছে!`, "success");
    }
  };

  // search/filter inputs
  const [searchQuery, setSearchQuery] = useState("");
  const [withdrawalFilter, setWithdrawalFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  // Form entries
  const [adminNotesText, setAdminNotesText] = useState<Record<string, string>>({});
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});

  // Editing profile state
  const [editingUid, setEditingUid] = useState<string | null>(null);
  const [editBalance, setEditBalance] = useState<number>(0);
  const [editBonusBalance, setEditBonusBalance] = useState<number>(0);
  const [editCode, setEditCode] = useState<string>("");
  const [editStatus, setEditStatus] = useState<"pending" | "approved" | "rejected">("approved");

  // Deletion and safe notification states
  const [deletingUid, setDeletingUid] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Save Config function
  const handleSaveConfig = async () => {
    try {
      const updatedConfig: AffiliateConfig = {
        isEnabled: configEnabled,
        referralRewardAmount: Number(configReferral),
        commissionPercentage: Number(configCommission),
        minimumWithdrawal: Number(configMinWithdrawal),
        withdrawalMethods: methods
      };
      await updateAffiliateConfig(updatedConfig);
      alert("✅ এফিলিয়েট কনফিগারেশন সফলভাবে আপডেট করা হয়েছে!");
    } catch (err: any) {
      alert("❌ কনফিগারেশন সেভ করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  // Profile actions
  const handleApproveApplicant = async (uid: string) => {
    const current = affiliateProfiles[uid];
    if (!current) return;
    const updatedProfiles = {
      ...affiliateProfiles,
      [uid]: {
        ...current,
        affiliateStatus: "approved" as const,
        approvedAt: new Date().toISOString()
      }
    };
    await updateAffiliateProfiles(updatedProfiles);
    alert("✅ আবেদনটি সফলভাবে অনুমোদন করা হয়েছে!");

    const affiliateCode = current.affiliateCode || current.affiliatecode || "";
    if (addAffiliateNotification) {
      await addAffiliateNotification(
        uid,
        "অ্যাফিলিয়েট আবেদন অনুমোদিত!",
        `অভিনন্দন! আপনার অ্যাফিলিয়েট পার্টনার আবেদনটি সফলভাবে অনুমোদিত হয়েছে। আপনার অ্যাফিলিয়েট কোড: ${affiliateCode}`,
        "system",
        { status: "approved", code: affiliateCode }
      );
    }

    const userEmail = current.email || users.find(u => u.uid === uid)?.email;
    const fullName = current.fullName || current.fullname || users.find(u => u.uid === uid)?.fullName || "অ্যাফিলিয়েট পার্টনার";
    if (userEmail) {
      const emailHtml = getApplicantApprovalTemplate(fullName, affiliateCode);
      await sendAffiliateEmail(userEmail, "অভিনন্দন! আপনার অ্যাফিলিয়েট আবেদনটি অনুমোদিত হয়েছে - Buy A to Z", emailHtml);
    }
  };

  const handleRejectApplicant = async (uid: string) => {
    const current = affiliateProfiles[uid];
    if (!current) return;
    const updatedProfiles = {
      ...affiliateProfiles,
      [uid]: {
        ...current,
        affiliateStatus: "rejected" as const,
        rejectedAt: new Date().toISOString()
      }
    };
    await updateAffiliateProfiles(updatedProfiles);
    alert("❌ আবেদনটি বাতিল করা হয়েছে।");

    if (addAffiliateNotification) {
      await addAffiliateNotification(
        uid,
        "অ্যাফিলিয়েট আবেদন বাতিল করা হয়েছে",
        "দুঃখিত, আপনার অ্যাফিলিয়েট পার্টনার আবেদনটি এই মুহূর্তে অনুমোদন করা সম্ভব হয়নি। বিস্তারিত জানতে সাপোর্ট মেসেজে যোগাযোগ করুন।",
        "system",
        { status: "rejected" }
      );
    }

    const userEmail = current.email || users.find(u => u.uid === uid)?.email;
    const fullName = current.fullName || current.fullname || users.find(u => u.uid === uid)?.fullName || "অ্যাফিলিয়েট পার্টনার";
    if (userEmail) {
      const emailHtml = getApplicantRejectionTemplate(fullName);
      await sendAffiliateEmail(userEmail, "অ্যাফিলিয়েট আবেদন আপডেট - Buy A to Z", emailHtml);
    }
  };

  // Withdrawal actions
  const handleApproveWd = async (withdrawId: string) => {
    const note = adminNotesText[withdrawId] || "";
    if (!note.trim()) {
      alert("প্লিজ টাকা পাঠানোর ট্রানজেকশন আইডি বা নোট লিখুন।");
      return;
    }

    try {
      // 1. Update withdrawal list
      const updatedWds = affiliateWithdrawals.map(wd => {
        if (wd.id === withdrawId) {
          return { ...wd, status: "approved" as const, adminNotes: note.trim(), approvedAt: new Date().toISOString() };
        }
        return wd;
      });
      await updateAffiliateWithdrawals(updatedWds);

      // 2. Update transaction status
      const currentWd = affiliateWithdrawals.find(wd => wd.id === withdrawId);
      if (currentWd) {
        const updatedTxs = affiliateTransactions.map(tx => {
          if (tx.userId === currentWd.userId && tx.type === "withdraw" && tx.description.includes(withdrawId)) {
            return { ...tx, status: "completed" as const };
          }
          return tx;
        });
        await updateAffiliateTransactions(updatedTxs);
      }

      setAdminNotesText(prev => {
        const next = { ...prev };
        delete next[withdrawId];
        return next;
      });

      alert("✅ ওয়ালেট ক্যাশআউট সফলভাবে পেমেন্ট অনুমোদন করা হয়েছে!");

      if (addAffiliateNotification && currentWd) {
        await addAffiliateNotification(
          currentWd.userId,
          "ক্যাশআউট পেমেন্ট সম্পন্ন হয়েছে!",
          `আপনার ৳${currentWd.amount.toLocaleString()} ক্যাশআউট অনুরোধটি (আইডি: ${withdrawId}) অনুমোদিত হয়েছে এবং পেমেন্ট পাঠানো হয়েছে। নোট: ${note.trim()}`,
          "withdrawal",
          { amount: currentWd.amount, status: "approved", note: note.trim(), id: withdrawId }
        );
      }

      // 3. Send email notification
      if (currentWd) {
        const profile = affiliateProfiles[currentWd.userId];
        const userEmail = profile?.email || users.find(u => u.uid === currentWd.userId)?.email;
        const fullName = profile?.fullName || currentWd.userFullName || "অ্যাফিলিয়েট পার্টনার";
        if (userEmail) {
          const emailHtml = getWithdrawalApprovalTemplate(
            fullName,
            currentWd.id,
            currentWd.amount,
            currentWd.method,
            note.trim()
          );
          await sendAffiliateEmail(userEmail, "ক্যাশআউট সফল হয়েছে! আপনার পেমেন্ট পাঠানো হয়েছে - Buy A to Z", emailHtml);
        }
      }
    } catch (err: any) {
      alert("❌ প্রসেস করতে ত্রুটি হয়েছে: " + err.message);
    }
  };

  const handleRejectWd = async (withdrawId: string) => {
    const note = adminNotesText[withdrawId] || "";
    if (!note.trim()) {
      alert("প্লিজ টাকা বাতিল করার কারণ বা বিবরণ নোট হিসেবে লিখুন।");
      return;
    }

    try {
      const currentWd = affiliateWithdrawals.find(wd => wd.id === withdrawId);
      if (!currentWd) return;

      // 1. Update withdrawal status to 'rejected'
      const updatedWds = affiliateWithdrawals.map(wd => {
        if (wd.id === withdrawId) {
          return { ...wd, status: "rejected" as const, adminNotes: note.trim() };
        }
        return wd;
      });
      await updateAffiliateWithdrawals(updatedWds);

      // 2. Refund original balance to user's profiles
      const uid = currentWd.userId;
      const profile = affiliateProfiles[uid];
      if (profile) {
        const updatedProfiles = {
          ...affiliateProfiles,
          [uid]: {
            ...profile,
            affiliateBalance: (profile.affiliateBalance || 0) + currentWd.amount
          }
        };
        await updateAffiliateProfiles(updatedProfiles);
      }

      // 3. Set transaction status to 'failed'
      const updatedTxs = affiliateTransactions.map(tx => {
        if (tx.userId === currentWd.userId && tx.type === "withdraw" && tx.description.includes(withdrawId)) {
          return { ...tx, status: "failed" as const, description: tx.description + " (বাতিল ও রিফান্ডকৃত)" };
        }
        return tx;
      });
      await updateAffiliateTransactions(updatedTxs);

      setAdminNotesText(prev => {
        const next = { ...prev };
        delete next[withdrawId];
        return next;
      });

      alert("❌ ক্যাশআউট পেমেন্টটি বাতিল এবং কাস্টমারের ওয়ালেটে রিফান্ড করা হয়েছে।");

      if (addAffiliateNotification && currentWd) {
        await addAffiliateNotification(
          currentWd.userId,
          "ক্যাশআউট পেমেন্ট বাতিল করা হয়েছে",
          `আপনার ৳${currentWd.amount.toLocaleString()} ক্যাশআউট অনুরোধটি (আইডি: ${withdrawId}) বাতিল করা হয়েছে এবং ওয়ালেটে রিফান্ড করা হয়েছে। কারণ: ${note.trim()}`,
          "withdrawal",
          { amount: currentWd.amount, status: "rejected", note: note.trim(), id: withdrawId }
        );
      }

      // 4. Send email notification
      const userEmail = profile?.email || users.find(u => u.uid === currentWd.userId)?.email;
      const fullName = profile?.fullName || currentWd.userFullName || "অ্যাফিলিয়েট পার্টনার";
      if (userEmail) {
        const emailHtml = getWithdrawalRejectionTemplate(
          fullName,
          currentWd.id,
          currentWd.amount,
          note.trim()
        );
        await sendAffiliateEmail(userEmail, "ক্যাশআউট পেমেন্ট অনুরোধ বাতিল নোটিফিকেশন - Buy A to Z", emailHtml);
      }
    } catch (err: any) {
      alert("❌ প্রসেস করতে ত্রুটি হয়েছে: " + err.message);
    }
  };

  // Support messages reply
  const handleSendReply = async (msgId: string) => {
    const text = replyTextMap[msgId] || "";
    if (!text.trim()) {
      alert("প্লিজ রিপ্লাইয়ের টেক্সট লিখুন।");
      return;
    }

    try {
      const updatedMsgs = affiliateMessages.map(msg => {
        if (msg.id === msgId) {
          return { ...msg, reply: text.trim(), repliedAt: new Date().toISOString() };
        }
        return msg;
      });
      await updateAffiliateMessages(updatedMsgs);

      setReplyTextMap(prev => {
        const next = { ...prev };
        delete next[msgId];
        return next;
      });

      alert("✅ আপনার উত্তর সফলভাবে পাঠানো হয়েছে!");
    } catch (err: any) {
      alert("❌ রিপ্লাই করতে ত্রুটি হয়েছে: " + err.message);
    }
  };

  // Manual Profile adjustment
  const handleStartEditProfile = (uid: string, prof: any) => {
    setEditingUid(uid);
    setEditBalance(prof.affiliateBalance || 0);
    setEditBonusBalance(prof.affiliateBonusBalance || 0);
    setEditCode(prof.affiliateCode || "");
    setEditStatus(prof.affiliateStatus || "approved");
  };

  const handleSaveProfileEdit = async (uid: string) => {
    const trimmedCode = editCode.trim().toUpperCase();
    if (!trimmedCode) {
      alert("কোডটি শূন্য হতে পারবে না।");
      return;
    }

    const duplicate = Object.values(affiliateProfiles).find(
      (p: any) => p && p.uid !== uid && p.affiliateCode?.toLowerCase() === trimmedCode.toLowerCase() && p.affiliateStatus !== "deleted"
    );
    if (duplicate) {
      alert("এই কোডটি ইতিমধ্যে অন্য কোনো প্রোফাইলে ব্যবহার করা হচ্ছে!");
      return;
    }

    try {
      const current = affiliateProfiles[uid];
      const updatedProfiles = {
        ...affiliateProfiles,
        [uid]: {
          ...current,
          affiliateBalance: Number(editBalance),
          affiliateBonusBalance: Number(editBonusBalance),
          affiliateCode: trimmedCode,
          affiliateStatus: editStatus
        }
      };
      await updateAffiliateProfiles(updatedProfiles);
      setEditingUid(null);
      alert("✅ প্রোফাইল সফলভাবে আপডেট করা হয়েছে!");

      // Send email detailing changes if any occurred
      const changes: { field: string; oldVal: string; newVal: string }[] = [];
      if (Number(current.affiliateBalance || 0) !== Number(editBalance)) {
        changes.push({
          field: "ওয়ালেট ব্যালেন্স (Available Balance)",
          oldVal: `৳${(current.affiliateBalance || 0).toLocaleString()}`,
          newVal: `৳${Number(editBalance).toLocaleString()}`
        });
      }
      if (Number(current.affiliateBonusBalance || 0) !== Number(editBonusBalance)) {
        changes.push({
          field: "বোনাস ব্যালেন্স (Bonus Balance)",
          oldVal: `৳${(current.affiliateBonusBalance || 0).toLocaleString()}`,
          newVal: `৳${Number(editBonusBalance).toLocaleString()}`
        });
      }
      if ((current.affiliateCode || "").trim().toUpperCase() !== trimmedCode) {
        changes.push({
          field: "অ্যাফিলিয়েট কোড (Affiliate Code)",
          oldVal: current.affiliateCode || "N/A",
          newVal: trimmedCode
        });
      }
      if ((current.affiliateStatus || "approved") !== editStatus) {
        const getStatusText = (st: string) => {
          if (st === "approved") return "অনুমোদিত (Approved)";
          if (st === "pending") return "অপেক্ষমান (Pending)";
          if (st === "rejected") return "বাতিলকৃত (Rejected)";
          return st;
        };
        changes.push({
          field: "স্ট্যাটাস (Status)",
          oldVal: getStatusText(current.affiliateStatus || "approved"),
          newVal: getStatusText(editStatus)
        });
      }

      if (changes.length > 0) {
        if (addAffiliateNotification) {
          const changeLines = changes.map(c => `• ${c.field}: ${c.oldVal} -> ${c.newVal}`).join("\n");
          await addAffiliateNotification(
            uid,
            "অ্যাকাউন্টের তথ্য আপডেট করা হয়েছে!",
            `আপনার অ্যাফিলিয়েট অ্যাকাউন্ট প্রোফাইল এডমিন প্যানেল থেকে আপডেট করা হয়েছে:\n${changeLines}`,
            "profile_update",
            { changes }
          );
        }

        const userEmail = current.email || users.find(u => u.uid === uid)?.email;
        const fullName = current.fullName || current.fullname || users.find(u => u.uid === uid)?.fullName || "অ্যাফিলিয়েট পার্টনার";
        if (userEmail) {
          const emailHtml = getProfileUpdateTemplate(fullName, changes);
          await sendAffiliateEmail(userEmail, "অ্যাফিলিয়েট প্রোফাইল আপডেট নোটিফিকেশন - Buy A to Z", emailHtml);
        }
      }
    } catch (err: any) {
      alert("❌ আপডেট করতে সমস্যা হয়েছে: " + err.message);
    }
  };

  const handleDeleteProfile = (uid: string) => {
    setDeletingUid(uid);
  };

  const executeDeleteProfile = async (uid: string) => {
    try {
      // 1. Completely delete from Supabase affiliate_profiles table
      const { error: dbErr } = await supabase
        .from("affiliate_profiles")
        .delete()
        .eq("uid", uid);
      if (dbErr) {
        console.warn("Failed to delete from affiliate_profiles table by uid:", dbErr.message);
      }

      await supabase
        .from("affiliate_profiles")
        .delete()
        .eq("userId", uid);

      // Explicitly add to deleted_affiliates config key in database to guarantee real-time sync
      try {
        const { data: cfgData } = await supabase
          .from("configs")
          .select("value")
          .eq("key", "deleted_affiliates")
          .maybeSingle();
        
        let currentDeleted: string[] = [];
        if (cfgData?.value && Array.isArray(cfgData.value)) {
          currentDeleted = cfgData.value;
        }
        
        if (!currentDeleted.includes(uid)) {
          const updatedDeleted = [...currentDeleted, uid];
          await supabase
            .from("configs")
            .upsert({ key: "deleted_affiliates", value: updatedDeleted }, { onConflict: "key" });
        }
      } catch (err) {
        console.warn("Failed to sync deleted_affiliates to cloud:", err);
      }

      // 2. Set status to 'deleted' in local state configs
      const updatedProfiles = { ...affiliateProfiles };
      let foundAny = false;
      Object.keys(updatedProfiles).forEach(key => {
        if (key === uid || updatedProfiles[key]?.uid === uid || updatedProfiles[key]?.userId === uid) {
          updatedProfiles[key] = {
            ...updatedProfiles[key],
            affiliateStatus: "deleted"
          };
          foundAny = true;
        }
      });
      if (!foundAny) {
        updatedProfiles[uid] = {
          uid,
          affiliateStatus: "deleted"
        };
      }

      // Pass the explicitly deleted UID as the second argument
      await (updateAffiliateProfiles as any)(updatedProfiles, uid);
      showToast("✅ এফিলিয়েট প্রোফাইলটি সফলভাবে মুছে ফেলা হয়েছে!", "success");
    } catch (err: any) {
      showToast("❌ মুছে ফেলতে সমস্যা হয়েছে: " + err.message, "error");
    }
  };

  // Filter lists based on tab & searchQuery
  const profileList = Object.entries(affiliateProfiles || {})
    .map(([key, val]: [string, any]) => {
      const safeVal = (val && typeof val === "object") ? val : {};
      return {
        ...safeVal,
        uid: safeVal.uid || safeVal.userId || key,
        userId: safeVal.userId || safeVal.uid || key
      };
    })
    .filter((p: any) => p.affiliateStatus !== "deleted");
  
  const pendingApplicants = profileList.filter((p: any) => p.affiliateStatus === "pending");

  const filteredAllProfiles = profileList.filter((p: any) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      p.fullName?.toLowerCase().includes(query) ||
      p.email?.toLowerCase().includes(query) ||
      p.mobileNumber?.includes(query) ||
      p.affiliateCode?.toLowerCase().includes(query)
    );
  });

  const filteredWithdrawals = affiliateWithdrawals.filter(wd => {
    if (withdrawalFilter !== "all" && wd.status !== withdrawalFilter) return false;
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      wd.userFullName?.toLowerCase().includes(query) ||
      wd.paymentDetails?.includes(query) ||
      wd.method?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="flex flex-col min-h-0 h-full bg-slate-50">
      {/* Upper Navigation Tabs */}
      <div className="bg-white border-b px-6 py-3 flex flex-wrap gap-2 items-center justify-between shadow-sm shrink-0">
        <div className="flex gap-1.5 overflow-x-auto">
          {[
            { id: "applicants", label: `Applicants (${pendingApplicants.length})`, icon: Users },
            { id: "all", label: "All Affiliates", icon: UserCheck },
            { id: "withdrawals", label: "Withdrawals", icon: Wallet },
            { id: "support", label: "Support & Inbox", icon: MessageSquare },
            { id: "config", label: "Affiliate Setup", icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSel = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setSearchQuery("");
                }}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all uppercase tracking-wider cursor-pointer ${
                  isSel
                    ? "bg-slate-900 text-white shadow-md shadow-slate-900/10"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Global search inside list views */}
        {(activeTab === "all" || activeTab === "withdrawals") && (
          <div className="relative w-full sm:w-64 mt-2 sm:mt-0">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search by name, email, code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 border-none rounded-xl pl-9 pr-4 py-2 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-slate-900 transition-all font-medium"
            />
          </div>
        )}
      </div>

      {/* Main Content Pane */}
      <div className="flex-1 overflow-y-auto p-6">
        
        {/* 1. CONFIGURATION TAB */}
        {activeTab === "config" && (
          <div className="space-y-6 max-w-5xl">
            {/* Upper Global Variables Box */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-6 max-w-2xl">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest border-b pb-3 flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-600" /> System Global Affiliate Variables
              </h3>

              {/* Toggle Enable State */}
              <div className="flex items-center justify-between p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide">
                    Enable Affiliate Program / এফিলিয়েট প্রোগ্রাম চালু করুন
                  </h4>
                  <p className="text-[10px] text-gray-500 font-medium">
                    গ্রাহক বা কাস্টমার এফিলিয়েট অপশন দেখতে পাবে কিনা তা কন্ট্রোল করুন।
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={configEnabled}
                    onChange={(e) => setConfigEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-600 uppercase tracking-wider mb-2">
                    Commission Percentage (%)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={configCommission}
                      onChange={(e) => setConfigCommission(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold font-mono outline-none focus:border-indigo-500 focus:bg-white transition"
                    />
                    <span className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 font-black text-xs font-mono">%</span>
                  </div>
                  <p className="text-[9px] text-gray-400 mt-1 font-medium">প্রতিটি অর্ডারে পণ্যের মোট মূল্যের অর্জিত কমিশন হার।</p>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-600 uppercase tracking-wider mb-2">
                    Referral Reward (৳)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 font-black text-xs font-mono">৳</span>
                    <input
                      type="number"
                      value={configReferral}
                      onChange={(e) => setConfigReferral(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-3 text-sm font-bold font-mono outline-none focus:border-indigo-500 focus:bg-white transition"
                    />
                  </div>
                  <p className="text-[9px] text-gray-400 mt-1 font-medium">যেকোনো রেফারেল সফলভাবে রেজিস্ট্রেশন করার পর বোনাস অ্যামাউন্ট।</p>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-600 uppercase tracking-wider mb-2">
                    Min Payout Target (৳)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 font-black text-xs font-mono">৳</span>
                    <input
                      type="number"
                      value={configMinWithdrawal}
                      onChange={(e) => setConfigMinWithdrawal(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-3 text-sm font-bold font-mono outline-none focus:border-indigo-500 focus:bg-white transition"
                    />
                  </div>
                  <p className="text-[9px] text-gray-400 mt-1 font-medium">ওয়ালেট থেকে টাকা ক্যাশআউট করার সর্বনিম্ন সীমা।</p>
                </div>
              </div>

              <button
                onClick={handleSaveConfig}
                className="bg-indigo-650 hover:bg-indigo-700 bg-indigo-600 text-white font-extrabold text-xs uppercase px-6 py-3 rounded-xl transition shadow-md active:scale-95"
              >
                Update Global Settings
              </button>
            </div>

            {/* Lower Dynamic Payment Methods Split View */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              {/* Left Column: Current Payment Methods List */}
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                        Payout Payment Methods / পেমেন্ট মেথড সমূহ
                      </h3>
                      <p className="text-[10px] text-gray-500 font-medium">
                        উইথড্র করার জন্য সক্রিয় বা নিষ্ক্রিয় পেমেন্ট মেথড সমূহ ম্যানেজ করুন।
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {methods.map((m) => (
                    <div 
                      key={m.id} 
                      className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                        m.isEnabled 
                          ? "bg-slate-50/50 border-slate-100" 
                          : "bg-gray-50/50 border-gray-150 opacity-75"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-slate-800">{m.name}</span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            m.isEnabled 
                              ? "bg-emerald-100 text-emerald-800" 
                              : "bg-gray-200 text-gray-600"
                          }`}>
                            {m.isEnabled ? "সক্রিয়" : "বন্ধ"}
                          </span>
                          {["bkash", "nagad", "rocket", "bank"].includes(m.id) && (
                            <span className="text-[8px] text-indigo-500 font-mono font-semibold">Core</span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 font-medium">
                          <span className="font-semibold text-slate-600">ID:</span> <code className="bg-slate-100 px-1 py-0.5 rounded text-[9px] font-mono">{m.id}</code>
                        </p>
                        <p className="text-[10px] text-slate-400 italic">
                          <span className="font-semibold text-slate-600">Placeholder:</span> {m.placeholder || "N/A"}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Active Toggle Switch Button */}
                        <button
                          onClick={() => handleToggleMethod(m.id)}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            m.isEnabled ? "bg-emerald-600" : "bg-gray-200"
                          }`}
                          title={m.isEnabled ? "মেথডটি বন্ধ করুন" : "মেথডটি চালু করুন"}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              m.isEnabled ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>

                        {/* Edit Button */}
                        <button
                          onClick={() => handleEditMethodClick(m)}
                          className="p-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-850 rounded-lg transition"
                          title="সম্পাদনা করুন"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Button */}
                        {!["bkash", "nagad", "rocket", "bank"].includes(m.id) ? (
                          <button
                            onClick={() => handleDeleteMethod(m.id)}
                            className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-800 rounded-lg transition"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            disabled
                            className="p-1.5 bg-gray-50 text-gray-300 cursor-not-allowed rounded-lg"
                            title="Core methods cannot be deleted"
                          >
                            <Trash2 className="w-3.5 h-3.5 opacity-40" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Add/Edit Payout Method Form */}
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                      <Plus className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                        {editingMethodId ? "Edit Payment Method" : "Add New Method"}
                      </h3>
                      <p className="text-[10px] text-gray-500 font-medium">
                        {editingMethodId ? "মেথড সংশোধন করুন" : "নতুন মেথড তৈরি করুন"}
                      </p>
                    </div>
                  </div>
                  {editingMethodId && (
                    <button 
                      onClick={handleCancelMethodEdit}
                      className="text-xs font-bold text-rose-600 hover:underline"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveMethodForm} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-wider mb-1.5">
                      Method Name / মেথডের নাম *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: Upay, Cellfin, Rocket Personal"
                      value={methodName}
                      onChange={(e) => setMethodName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold outline-none focus:border-indigo-500 focus:bg-white transition"
                    />
                  </div>

                  {!editingMethodId && (
                    <div>
                      <label className="block text-[10px] font-black text-slate-600 uppercase tracking-wider mb-1.5">
                        Method Unique ID / ইউনিক আইডি (ঐচ্ছিক)
                      </label>
                      <input
                        type="text"
                        placeholder="যেমন: upay (ফাঁকা রাখলে অটো তৈরি হবে)"
                        value={methodIdInput}
                        onChange={(e) => setMethodIdInput(e.target.value.replace(/[^a-zA-Z0-9_]/g, "").toLowerCase())}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold outline-none focus:border-indigo-500 focus:bg-white transition"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-black text-slate-600 uppercase tracking-wider mb-1.5">
                      Instruction / ইউজারদের জন্য নির্দেশিকা
                    </label>
                    <textarea
                      rows={3}
                      placeholder="যেমন: উপায় পার্সোনাল নম্বর দিন (১১ ডিজিট)"
                      value={methodPlaceholder}
                      onChange={(e) => setMethodPlaceholder(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold outline-none focus:border-indigo-500 focus:bg-white transition resize-none"
                    />
                    <p className="text-[8px] text-slate-400 mt-1">ক্যাশআউট রিকোয়েস্ট করার সময় ইউজাররা এই নির্দেশিকা অনুযায়ী তাদের তথ্য ইনপুট করবে।</p>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase py-3 rounded-xl transition shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    {editingMethodId ? "Update Method Details" : "Create Payment Method"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* 2. APPLICANTS TAB */}
        {activeTab === "applicants" && (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest border-b pb-3 mb-5 flex items-center gap-2">
              <Users className="w-5 h-5 text-orange-600" /> Pending Affiliate Applications / রেজিস্ট্রেশন আবেদন ({pendingApplicants.length})
            </h3>

            {pendingApplicants.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-400 text-sm font-semibold">কোনো আবেদন অমীমাংসিত অবস্থায় নেই।</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {pendingApplicants.map((p: any) => (
                  <div key={p.uid} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="text-sm font-bold text-slate-800 font-heading">{p.fullName}</h4>
                          <p className="text-xs text-slate-400 font-mono">{p.email}</p>
                        </div>
                        <span className="text-[9px] font-black uppercase bg-orange-100 text-orange-800 border border-orange-205 px-2 py-0.5 rounded-lg">
                          PENDING FOR APPROVAL
                        </span>
                      </div>

                      <div className="space-y-2.5 text-xs text-slate-600 border-t pt-3 mt-3">
                        <p><strong>Mobile / Payout contact:</strong> <span className="text-slate-900 font-bold">{p.mobileNumber}</span></p>
                        <p><strong>Verified Email Address:</strong> <span className="text-slate-900 font-bold font-mono">{p.email || "N/A"}</span></p>
                        <p><strong>Home Address:</strong> <span className="text-slate-800 font-medium">{p.address || "N/A"}</span></p>
                        {p.nid && <p><strong>NID Card Number:</strong> <span className="text-slate-900 font-mono font-bold">{p.nid}</span></p>}
                        {p.referredBy && <p><strong>Referred By Code:</strong> <span className="text-orange-700 bg-orange-50 px-1 py-0.5 rounded font-bold font-mono">{p.referredBy}</span></p>}
                        {p.introText && <p><strong>How they plan to promote:</strong> <span className="text-slate-500 block italic mt-1 bg-white p-2 border border-slate-100 rounded">"{p.introText}"</span></p>}
                        <p><strong>Preferred Custom Code:</strong> <span className="font-mono bg-white border px-1.5 py-0.5 text-indigo-700 font-black text-[12px] rounded">{p.affiliateCode}</span></p>
                        <p><strong>Applied Date:</strong> <span className="text-slate-500">{new Date(p.appliedAt).toLocaleString()}</span></p>
                      </div>
                    </div>

                    <div className="flex gap-2 border-t pt-4 mt-4">
                      <button
                        onClick={() => handleApproveApplicant(p.uid)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 active:scale-[0.97]"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve / অনুমোদন করুন
                      </button>
                      <button
                        onClick={() => handleRejectApplicant(p.uid)}
                        className="flex-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-xs uppercase py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 active:scale-[0.97]"
                      >
                        <XCircle className="w-4 h-4" /> Deny / বাতিল করুন
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. WITHDRAWALS TAB */}
        {activeTab === "withdrawals" && (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3 mb-2 flex-wrap gap-3">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <Wallet className="w-5 h-5 text-indigo-650" /> Payout Cache Withdrawal Requests / ওয়ালেট টাকা উত্তোলন
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400">Filter Status:</span>
                <select
                  value={withdrawalFilter}
                  onChange={(e: any) => setWithdrawalFilter(e.target.value)}
                  className="bg-slate-100 border-none text-xs font-bold text-slate-700 px-3 py-1.5 rounded-xl outline-none"
                >
                  <option value="all">All Withdrawals</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            {filteredWithdrawals.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-400 text-sm font-semibold">কোনো টাকা উত্তোলনের হিস্টরি খুঁজে পাওয়া যায়নি।</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-medium border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-slate-50 text-gray-400 uppercase text-[9px] tracking-wider border-b border-gray-100">
                      <th className="py-3 px-4">Applicant</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Method</th>
                      <th className="py-3 px-4">Payment Account Details</th>
                      <th className="py-3 px-4">Date Submitted</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions / Trans ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredWithdrawals.map((wd) => (
                      <tr key={wd.id} className="hover:bg-slate-50/50">
                        <td className="py-3.5 px-4 font-bold text-slate-800">{wd.userFullName}</td>
                        <td className="py-3.5 px-4 font-black text-indigo-700 text-sm">৳{wd.amount}</td>
                        <td className="py-3.5 px-4">
                          <span className="bg-indigo-100 text-indigo-900 font-bold px-2.5 py-0.5 rounded text-[10px] uppercase font-mono">
                            {wd.method}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 font-bold font-mono">{wd.paymentDetails}</td>
                        <td className="py-3.5 px-4 text-gray-400">{new Date(wd.timestamp).toLocaleString()}</td>
                        <td className="py-3.5 px-4">
                          <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full ${
                            wd.status === "approved" ? "bg-emerald-500 text-white" :
                            wd.status === "pending" ? "bg-amber-500 text-white" : "bg-rose-500 text-white"
                          }`}>
                            {wd.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {wd.status === "pending" ? (
                            <div className="flex flex-col items-end gap-2">
                              <input
                                required
                                type="text"
                                placeholder="TxID / Transaction details *"
                                value={adminNotesText[wd.id] || ""}
                                onChange={(e) => setAdminNotesText(prev => ({ ...prev, [wd.id]: e.target.value }))}
                                className="border border-gray-200 outline-none focus:border-indigo-500 px-3 py-1.5 text-xs rounded-lg w-52 bg-white text-left font-medium"
                              />
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleApproveWd(wd.id)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase px-2.5 py-1.5 rounded-lg transition"
                                >
                                  Complete Payout
                                </button>
                                <button
                                  onClick={() => handleRejectWd(wd.id)}
                                  className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[10px] font-black uppercase px-2.5 py-1.5 rounded-lg transition"
                                >
                                  Reject & Refund
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="text-right">
                              <span className="text-[10px] font-mono text-gray-400 block">Payout Notes:</span>
                              <span className="text-[11px] font-bold text-slate-700">{wd.adminNotes || "N/A"}</span>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 4. SUPPORT MSGS INBOX */}
        {activeTab === "support" && (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest border-b pb-3 mb-5 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-600" /> Affiliate Support Inquiries / সাপোর্ট বার্তা ({affiliateMessages.length})
            </h3>

            {affiliateMessages.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-400 text-sm font-semibold">ইনবক্সে কোনো বার্তা নেই।</p>
              </div>
            ) : (
              <div className="space-y-6">
                {affiliateMessages.map((msg) => (
                  <div key={msg.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-start border-b pb-2.5 flex-wrap gap-2">
                      <div>
                        <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">{msg.userName} ({msg.userMobile})</h4>
                        <p className="text-[10px] text-gray-400 mt-0.5">{new Date(msg.timestamp).toLocaleString()}</p>
                      </div>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                        msg.reply ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-rose-800"
                      }`}>
                        {msg.reply ? "REPLIED" : "NO REPLY"}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-bold text-indigo-900 uppercase tracking-wide">Subject: {msg.subject}</p>
                      <p className="text-xs text-slate-700 mt-1 pb-2 leading-relaxed bg-white border border-slate-200/50 px-3.5 py-2.5 rounded-xl font-bold">
                        {msg.message}
                      </p>
                    </div>

                    {msg.reply ? (
                      <div className="bg-slate-100 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 space-y-1">
                        <strong className="text-slate-800 block text-[10px] uppercase font-black">Your Admin Reply:</strong>
                        <p className="font-medium text-slate-800">{msg.reply}</p>
                        <span className="text-[9px] text-slate-400 block mt-1">Replied At: {new Date(msg.repliedAt).toLocaleString()}</span>
                      </div>
                    ) : (
                      <div className="space-y-2 pt-2 border-t">
                        <textarea
                          placeholder="Type your admin reply here..."
                          value={replyTextMap[msg.id] || ""}
                          onChange={(e) => setReplyTextMap(prev => ({ ...prev, [msg.id]: e.target.value }))}
                          rows={2}
                          className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs outline-none focus:border-indigo-500 transition resize-none font-medium"
                        />
                        <button
                          onClick={() => handleSendReply(msg.id)}
                          className="bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] uppercase px-4 py-2 rounded-lg transition flex items-center gap-1 shadow-sm"
                        >
                          <Send className="w-3 h-3" /> Send Reply / উত্তর দিন
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 5. ALL AFFILIATES PROFILES */}
        {activeTab === "all" && (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest border-b pb-3 mb-5 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" /> All Registerd Affiliates / সকল এফিলিয়েট প্রোফাইল ({filteredAllProfiles.length})
            </h3>

            {filteredAllProfiles.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-400 text-sm font-semibold">কোনো এফিলিয়েট একাউন্ট পাওয়া যায়নি।</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-medium border-collapse min-w-[800px]">
                  <thead>
                    <tr className="bg-slate-50 text-gray-400 uppercase text-[9px] tracking-wider border-b border-gray-100">
                      <th className="py-3 px-4">Full Name</th>
                      <th className="py-3 px-4">Preferred Code</th>
                      <th className="py-3 px-4">Contact Contact</th>
                      <th className="py-3 px-4">Available Bal</th>
                      <th className="py-3 px-4">Bonus Bal</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions / Adjust</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredAllProfiles.map((p: any) => {
                      const isEditing = editingUid === p.uid;
                      return (
                        <tr key={p.uid} className="hover:bg-slate-50/50">
                          <td className="py-3 px-4">
                            <span className="font-extrabold text-slate-800 block text-sm">{p.fullName}</span>
                            <span className="text-[10px] text-gray-500 font-mono block">{p.email}</span>
                            {p.address && <span className="text-[10px] text-slate-500 block break-words max-w-[200px]">📍 {p.address}</span>}
                            {p.nid && <span className="text-[10px] text-slate-600 font-mono block bg-slate-50 border px-1 w-max rounded mt-0.5">NID: {p.nid}</span>}
                            {p.referredBy && <span className="text-[10px] text-orange-700 font-mono block">Referred by: {p.referredBy}</span>}
                          </td>
                          <td className="py-3 px-4">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editCode}
                                onChange={(e) => setEditCode(e.target.value)}
                                className="border border-indigo-200 bg-white font-mono uppercase font-black px-2 py-1 text-xs rounded outline-none focus:border-indigo-600 font-bold"
                              />
                            ) : (
                              <span className="font-mono bg-indigo-50 border border-indigo-100 text-indigo-700 font-black px-2.5 py-1 text-sm rounded">
                                {p.affiliateCode}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-slate-600 font-bold font-mono">{p.mobileNumber}</span>
                          </td>
                          <td className="py-3 px-4">
                            {isEditing ? (
                              <div className="relative">
                                <span className="absolute left-1.5 inset-y-0 flex items-center text-gray-400 font-mono">৳</span>
                                <input
                                  type="number"
                                  value={editBalance}
                                  onChange={(e) => setEditBalance(Number(e.target.value))}
                                  className="border border-indigo-200 bg-white pl-4.5 pr-1 py-1 text-xs rounded w-20 outline-none focus:border-indigo-600 font-bold font-mono"
                                />
                              </div>
                            ) : (
                              <span className="font-extrabold text-emerald-600 text-sm">৳{(p.affiliateBalance || 0).toLocaleString()}</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {isEditing ? (
                              <div className="relative">
                                <span className="absolute left-1.5 inset-y-0 flex items-center text-gray-400 font-mono">৳</span>
                                <input
                                  type="number"
                                  value={editBonusBalance}
                                  onChange={(e) => setEditBonusBalance(Number(e.target.value))}
                                  className="border border-indigo-200 bg-white pl-4.5 pr-1 py-1 text-xs rounded w-20 outline-none focus:border-indigo-600 font-bold font-mono"
                                />
                              </div>
                            ) : (
                              <span className="font-extrabold text-orange-600 text-sm">৳{(p.affiliateBonusBalance || 0).toLocaleString()}</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {isEditing ? (
                              <select
                                value={editStatus}
                                onChange={(e: any) => setEditStatus(e.target.value)}
                                className="border border-indigo-200 bg-white px-2 py-1 text-xs rounded outline-none focus:border-indigo-600 font-bold text-slate-700"
                              >
                                <option value="approved">Approved</option>
                                <option value="pending">Pending</option>
                                <option value="rejected">Rejected</option>
                              </select>
                            ) : (
                              <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full ${
                                p.affiliateStatus === "approved" ? "bg-emerald-500 text-white" :
                                p.affiliateStatus === "pending" ? "bg-amber-500 text-white" : "bg-rose-500 text-white"
                              }`}>
                                {p.affiliateStatus || "approved"}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {isEditing ? (
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={() => handleSaveProfileEdit(p.uid)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase px-3 py-1.5 rounded-lg transition"
                                >
                                  Save Change
                                </button>
                                <button
                                  onClick={() => setEditingUid(null)}
                                  className="bg-slate-100 hover:bg-slate-200 text-slate-500 text-[10px] font-bold uppercase px-3 py-1.5 rounded-lg transition"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={() => handleStartEditProfile(p.uid, p)}
                                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-black uppercase px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Edit2 className="w-3 h-3" /> Adjust
                                </button>
                                <button
                                  onClick={() => handleDeleteProfile(p.uid)}
                                  className="bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 text-[10px] font-black uppercase px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
                                  title="Delete Affiliate Profile / এফিলিয়েট ডিলিট করুন"
                                >
                                  <Trash2 className="w-3 h-3" /> Delete
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Custom Confirmation Modal */}
      {deletingUid && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-[9999]">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6">
              <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mb-4">
                <Trash2 className="w-6 h-6" />
              </div>
              <h4 className="text-base font-black text-slate-900 mb-1">
                Confirm Deletion / এফিলিয়েট ডিলিট নিশ্চিত করুন
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to delete this affiliate profile? This user will lose their affiliate code, earnings, and status.
                <br />
                <span className="font-extrabold text-slate-700 block mt-2">
                  আপনি কি নিশ্চিত এই এফিলিয়েট প্রোফাইলটি মুছে ফেলতে চান? এর ফলে ব্যবহারকারী তার এফিলিয়েট কোড এবং ব্যালেন্স হারাবেন।
                </span>
              </p>
            </div>
            <div className="bg-slate-50 px-6 py-4 flex gap-3 justify-end border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeletingUid(null)}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Cancel / বাতিল
              </button>
              <button
                type="button"
                onClick={() => {
                  const idToDelete = deletingUid;
                  setDeletingUid(null);
                  executeDeleteProfile(idToDelete);
                }}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition shadow-sm hover:shadow cursor-pointer"
              >
                Yes, Delete / হ্যাঁ, ডিলিট করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-[9999] bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-800/50 flex items-center gap-2.5 animate-in slide-in-from-bottom-5 duration-300">
          <span className="text-sm">
            {notification.type === "success" ? "✨" : "⚠️"}
          </span>
          <span className="text-xs font-bold">{notification.message}</span>
        </div>
      )}
    </div>
  );
};
