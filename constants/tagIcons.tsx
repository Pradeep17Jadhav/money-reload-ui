"use client";

import AccountBalance from "@mui/icons-material/AccountBalance";
import AccountBalanceWallet from "@mui/icons-material/AccountBalanceWallet";
import AirlineSeatReclineNormal from "@mui/icons-material/AirlineSeatReclineNormal";
import Apartment from "@mui/icons-material/Apartment";
import Apple from "@mui/icons-material/Apple";
import Apps from "@mui/icons-material/Apps";
import AutoAwesome from "@mui/icons-material/AutoAwesome";
import Biotech from "@mui/icons-material/Biotech";
import Bolt from "@mui/icons-material/Bolt";
import BugReport from "@mui/icons-material/BugReport";
import Build from "@mui/icons-material/Build";
import Business from "@mui/icons-material/Business";
import Cake from "@mui/icons-material/Cake";
import Celebration from "@mui/icons-material/Celebration";
import Chair from "@mui/icons-material/Chair";
import Checkroom from "@mui/icons-material/Checkroom";
import ChildCare from "@mui/icons-material/ChildCare";
import Computer from "@mui/icons-material/Computer";
import Construction from "@mui/icons-material/Construction";
import ContentCut from "@mui/icons-material/ContentCut";
import Cookie from "@mui/icons-material/Cookie";
import CreditCard from "@mui/icons-material/CreditCard";
import CurrencyBitcoin from "@mui/icons-material/CurrencyBitcoin";
import DeliveryDining from "@mui/icons-material/DeliveryDining";
import Devices from "@mui/icons-material/Devices";
import Diamond from "@mui/icons-material/Diamond";
import DirectionsBus from "@mui/icons-material/DirectionsBus";
import DirectionsCar from "@mui/icons-material/DirectionsCar";
import DirectionsWalk from "@mui/icons-material/DirectionsWalk";
import Edit from "@mui/icons-material/Edit";
import Egg from "@mui/icons-material/Egg";
import Event from "@mui/icons-material/Event";
import FamilyRestroom from "@mui/icons-material/FamilyRestroom";
import FitnessCenter from "@mui/icons-material/FitnessCenter";
import Flight from "@mui/icons-material/Flight";
import FreeBreakfast from "@mui/icons-material/FreeBreakfast";
import Gavel from "@mui/icons-material/Gavel";
import Groups from "@mui/icons-material/Groups";
import Hiking from "@mui/icons-material/Hiking";
import Home from "@mui/icons-material/Home";
import Hotel from "@mui/icons-material/Hotel";
import House from "@mui/icons-material/House";
import Kitchen from "@mui/icons-material/Kitchen";
import Laptop from "@mui/icons-material/Laptop";
import LiveTv from "@mui/icons-material/LiveTv";
import LocalBar from "@mui/icons-material/LocalBar";
import LocalCafe from "@mui/icons-material/LocalCafe";
import LocalDining from "@mui/icons-material/LocalDining";
import LocalDrink from "@mui/icons-material/LocalDrink";
import LocalFlorist from "@mui/icons-material/LocalFlorist";
import LocalGasStation from "@mui/icons-material/LocalGasStation";
import LocalHospital from "@mui/icons-material/LocalHospital";
import LocalLaundryService from "@mui/icons-material/LocalLaundryService";
import LocalShipping from "@mui/icons-material/LocalShipping";
import LocalTaxi from "@mui/icons-material/LocalTaxi";
import LunchDining from "@mui/icons-material/LunchDining";
import MedicalServices from "@mui/icons-material/MedicalServices";
import Medication from "@mui/icons-material/Medication";
import MenuBook from "@mui/icons-material/MenuBook";
import MonetizationOn from "@mui/icons-material/MonetizationOn";
import MoreHoriz from "@mui/icons-material/MoreHoriz";
import Movie from "@mui/icons-material/Movie";
import Paid from "@mui/icons-material/Paid";
import Palette from "@mui/icons-material/Palette";
import Payments from "@mui/icons-material/Payments";
import Person from "@mui/icons-material/Person";
import PhoneAndroid from "@mui/icons-material/PhoneAndroid";
import Plumbing from "@mui/icons-material/Plumbing";
import QueryStats from "@mui/icons-material/QueryStats";
import Receipt from "@mui/icons-material/Receipt";
import Restaurant from "@mui/icons-material/Restaurant";
import Sanitizer from "@mui/icons-material/Sanitizer";
import Savings from "@mui/icons-material/Savings";
import School from "@mui/icons-material/School";
import SelfImprovement from "@mui/icons-material/SelfImprovement";
import ShoppingBag from "@mui/icons-material/ShoppingBag";
import ShoppingCart from "@mui/icons-material/ShoppingCart";
import ShowChart from "@mui/icons-material/ShowChart";
import SmartToy from "@mui/icons-material/SmartToy";
import Spa from "@mui/icons-material/Spa";
import Sports from "@mui/icons-material/Sports";
import SportsSoccer from "@mui/icons-material/SportsSoccer";
import Store from "@mui/icons-material/Store";
import Subscriptions from "@mui/icons-material/Subscriptions";
import Subway from "@mui/icons-material/Subway";
import TempleHindu from "@mui/icons-material/TempleHindu";
import Theaters from "@mui/icons-material/Theaters";
import Toll from "@mui/icons-material/Toll";
import Train from "@mui/icons-material/Train";
import TrendingUp from "@mui/icons-material/TrendingUp";
import TwoWheeler from "@mui/icons-material/TwoWheeler";
import VolunteerActivism from "@mui/icons-material/VolunteerActivism";
import WaterDrop from "@mui/icons-material/WaterDrop";
import Wifi from "@mui/icons-material/Wifi";
import Work from "@mui/icons-material/Work";

import type { ComponentType } from "react";
import type { SvgIconProps } from "@mui/material/SvgIcon";

export type TagIconComponent = ComponentType<SvgIconProps>;

/**
 * Single mapping from the contract's icon keys to MUI icon components.
 * Add new icons here only — the catalog data itself stays icon-agnostic.
 */
export const TAG_ICON_COMPONENTS: Record<string, TagIconComponent> = {
  AccountBalance,
  AccountBalanceWallet,
  AirlineSeatReclineNormal,
  Apartment,
  Apple,
  Apps,
  AutoAwesome,
  Biotech,
  Bolt,
  BugReport,
  Build,
  Business,
  Cake,
  Celebration,
  Chair,
  Checkroom,
  ChildCare,
  Computer,
  Construction,
  ContentCut,
  Cookie,
  CreditCard,
  CurrencyBitcoin,
  DeliveryDining,
  Devices,
  Diamond,
  DirectionsBus,
  DirectionsCar,
  DirectionsWalk,
  Edit,
  Egg,
  Event,
  FamilyRestroom,
  FitnessCenter,
  Flight,
  FreeBreakfast,
  Gavel,
  Groups,
  Hiking,
  Home,
  Hotel,
  House,
  Kitchen,
  Laptop,
  LiveTv,
  LocalBar,
  LocalCafe,
  LocalDining,
  LocalDrink,
  LocalFlorist,
  LocalGasStation,
  LocalHospital,
  LocalLaundryService,
  LocalShipping,
  LocalTaxi,
  LunchDining,
  MedicalServices,
  Medication,
  MenuBook,
  MonetizationOn,
  MoreHoriz,
  Movie,
  Paid,
  Palette,
  Payments,
  Person,
  PhoneAndroid,
  Plumbing,
  QueryStats,
  Receipt,
  Restaurant,
  Sanitizer,
  Savings,
  School,
  SelfImprovement,
  ShoppingBag,
  ShoppingCart,
  ShowChart,
  SmartToy,
  Spa,
  Sports,
  SportsSoccer,
  Store,
  Subscriptions,
  Subway,
  TempleHindu,
  Theaters,
  Toll,
  Train,
  TrendingUp,
  TwoWheeler,
  VolunteerActivism,
  WaterDrop,
  Wifi,
  Work,
};

export const TagIcon = ({ icon, ...props }: { icon: string } & SvgIconProps) => {
  const Component = TAG_ICON_COMPONENTS[icon];
  if (!Component) return null;
  return <Component {...props} />;
};
