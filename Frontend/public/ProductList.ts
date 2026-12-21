import { Product } from "types";
import {
    Wallet,
    Gamepad2,
    PhoneCall,
    Earth,
    BookIcon,
    EuroIcon,
    WalletCards,
    // Card,
    Plane,
    Network,
    Monitor,
    LoaderIcon,
    IdCard,
    ShoppingBag,
    CurrencyIcon,
    Banknote
  } from "lucide-react";



  export const Products: Product[] = [
    {
      icon: Earth,
      Name: "Data",
      // href: "/",
      href: "/User/Mobiledata",
      // comingSoon: true,
    },
    {
      icon: PhoneCall,
      Name: "Airtime",
      // href: "",
      href: "/User/AirtimeTopup",
      // comingSoon: true,
    },
     {
      icon: Monitor,
      Name: "Tv",
      // href: "",
      href: "/User/Tvsubscription",
      // comingSoon: true,
    },
    {
      icon: Banknote,
      // icon: WalletCards,
      // icon: IdCard,
      Name: "V-card",
      href: "/User/Card",
      // comingSoon: true,
    },
    {
      icon: CurrencyIcon,
      // icon: BookIcon,
      Name: "A-2-cash",
      href: "",
      // href: "/User/Betting",
      comingSoon: true,
    },
    {
      icon: IdCard,
      Name: "Gift card",
      href: "",
      // href: "/User/GiftCard",
      comingSoon: true,
    },
    {
      icon: EuroIcon,
      Name: "FX swap",
      href: "",
      // href: "/User/Convertmoney",
      comingSoon: true,  
    },
    {
      icon: Gamepad2,
      Name: "Betting",
      href: "",
      // href: "/User/Betting",
      comingSoon: true,
    },
   
    // {
    //   icon: LoaderIcon,
    //   Name: "view More",
    //   href: "/User/ViewMore"
    // },
  ]



