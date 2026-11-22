export interface DonationTier {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  amount: string;
  tags: string[];
  image: string;
  description: string;
  basketContents: string[];
}

export interface CampaignData {
  /** Total fundraising target in naira. */
  fundraisingTarget: number;
  /** Total amount contributed so far in naira. */
  amountContributed: number;
  /** Cost of one Grace Basket in naira. */
  costPerBasket: number;
}

export interface BankAccountDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  sortCode?: string;
  reference: string;
}
