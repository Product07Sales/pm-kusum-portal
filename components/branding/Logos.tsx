import Image from "next/image";

export function IndianBankLogo({ className = "h-10" }: { className?: string }) {
  return (
    <div className={`flex items-center ${className}`}>
      <Image
        src="/logos/indian-bank.png"
        alt="Indian Bank"
        width={420}
        height={120}
        priority
        className="h-full w-auto object-contain"
      />
    </div>
  );
}

export function UpAgriLogo({ className = "h-10" }: { className?: string }) {
  return (
    <div className={`flex items-center ${className}`}>
      <Image
        src="/logos/up-agri.png"
        alt="Department of Agriculture, Government of Uttar Pradesh"
        width={400}
        height={400}
        priority
        className="h-full w-auto object-contain"
      />
    </div>
  );
}
