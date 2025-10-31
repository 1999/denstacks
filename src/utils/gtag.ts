// @see https://ads.google.com/aw/conversions?ocid=7877676121&euid=1578031665&__u=6136708585&uscid=7877676121&__c=6365931729&authuser=0
type ConversionAction = {
  label: string;
  value: number;
};

export const conversionGoodreadsImport: ConversionAction = {
  label: "8KUpCOmVzvQbEO3C9qxC",
  value: 1,
};

export const conversionSearch: ConversionAction = {
  label: "AVabCOyVzvQbEO3C9qxC",
  value: 0.2,
};

export const conversionToggleRead: ConversionAction = {
  label: "s0LcCO-VzvQbEO3C9qxC",
  value: 0.5,
};

export const conversionToggleReadLater: ConversionAction = {
  label: "wmjoCPKVzvQbEO3C9qxC",
  value: 0.5,
};

export const conversionAddReview: ConversionAction = {
  label: "e0cVCPWVzvQbEO3C9qxC",
  value: 0.5,
};

export const conversionMisc: ConversionAction = {
  label: "Ac9PCPiVzvQbEO3C9qxC",
  value: 0.1,
};

export const trackGoogle = ({ label, value }: ConversionAction) => {
  const isLocal = import.meta.env.VITE_ENVIRONMENT === "local";
  if (isLocal) {
    console.log("trackGoogle", { label, value });
    return;
  }

  gtag("event", "conversion", {
    send_to: `${import.meta.env.VITE_GTAG_ID}/${label}`,
    value,
  });
};
