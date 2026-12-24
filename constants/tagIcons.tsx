"use client";

import AISparkleFilledIcon from "uireload/icons/AISparkleFilled";
import ApartmentFilledIcon from "uireload/icons/ApartmentFilled";
import AppleFilledIcon from "uireload/icons/AppleFilled";
import AppsFilledIcon from "uireload/icons/AppsFilled";
import BabyFilledIcon from "uireload/icons/BabyFilled";
import BankFilledIcon from "uireload/icons/BankFilled";
import BanknotesFilledIcon from "uireload/icons/BanknotesFilled";
import BoltFilledIcon from "uireload/icons/BoltFilled";
import BookOpenFilledIcon from "uireload/icons/BookOpenFilled";
import BreadFilledIcon from "uireload/icons/BreadFilled";
import BugFilledIcon from "uireload/icons/BugFilled";
import BuildFilledIcon from "uireload/icons/BuildFilled";
import BurgerFilledIcon from "uireload/icons/BurgerFilled";
import BusFilledIcon from "uireload/icons/BusFilled";
import BusinessFilledIcon from "uireload/icons/BusinessFilled";
import CakeFilledIcon from "uireload/icons/CakeFilled";
import CarFilledIcon from "uireload/icons/CarFilled";
import CartFilledIcon from "uireload/icons/CartFilled";
import CelebrateFilledIcon from "uireload/icons/CelebrateFilled";
import ChairFilledIcon from "uireload/icons/ChairFilled";
import CocktailFilledIcon from "uireload/icons/CocktailFilled";
import CoffeeFilledIcon from "uireload/icons/CoffeeFilled";
import CoinFilledIcon from "uireload/icons/CoinFilled";
import CoinsFilledIcon from "uireload/icons/CoinsFilled";
import ComputerFilledIcon from "uireload/icons/ComputerFilled";
import ConstructionFilledIcon from "uireload/icons/ConstructionFilled";
import CookieFilledIcon from "uireload/icons/CookieFilled";
import CottageFilledIcon from "uireload/icons/CottageFilled";
import CreditCardFilledIcon from "uireload/icons/CreditCardFilled";
import CurrencyBitcoinIcon from "uireload/icons/CurrencyBitcoin";
import CutFilledIcon from "uireload/icons/CutFilled";
import DeliveryFilledIcon from "uireload/icons/DeliveryFilled";
import DevicesFilledIcon from "uireload/icons/DevicesFilled";
import DiamondFilledIcon from "uireload/icons/DiamondFilled";
import DrinkFilledIcon from "uireload/icons/DrinkFilled";
import DumbbellFilledIcon from "uireload/icons/DumbbellFilled";
import EditFilledIcon from "uireload/icons/EditFilled";
import EggFilledIcon from "uireload/icons/EggFilled";
import EventFilledIcon from "uireload/icons/EventFilled";
import FamilyFilledIcon from "uireload/icons/FamilyFilled";
import FaucetFilledIcon from "uireload/icons/FaucetFilled";
import FlightFilledIcon from "uireload/icons/FlightFilled";
import FlowerFilledIcon from "uireload/icons/FlowerFilled";
import FridgeFilledIcon from "uireload/icons/FridgeFilled";
import FuelFilledIcon from "uireload/icons/FuelFilled";
import GavelFilledIcon from "uireload/icons/GavelFilled";
import GroupsFilledIcon from "uireload/icons/GroupsFilled";
import HandHeartFilledIcon from "uireload/icons/HandHeartFilled";
import HangerIcon from "uireload/icons/Hanger";
import HikingFilledIcon from "uireload/icons/HikingFilled";
import HomeFilledIcon from "uireload/icons/HomeFilled";
import HospitalFilledIcon from "uireload/icons/HospitalFilled";
import HotelFilledIcon from "uireload/icons/HotelFilled";
import LaptopFilledIcon from "uireload/icons/LaptopFilled";
import LaundryFilledIcon from "uireload/icons/LaundryFilled";
import LineChartIcon from "uireload/icons/LineChart";
import MedicalKitFilledIcon from "uireload/icons/MedicalKitFilled";
import MeditationFilledIcon from "uireload/icons/MeditationFilled";
import MicroscopeFilledIcon from "uireload/icons/MicroscopeFilled";
import MoreHorizIcon from "uireload/icons/MoreHoriz";
import MotorcycleFilledIcon from "uireload/icons/MotorcycleFilled";
import MovieFilledIcon from "uireload/icons/MovieFilled";
import PaletteFilledIcon from "uireload/icons/PaletteFilled";
import PersonFilledIcon from "uireload/icons/PersonFilled";
import PiggyBankFilledIcon from "uireload/icons/PiggyBankFilled";
import PillFilledIcon from "uireload/icons/PillFilled";
import QueryStatsIcon from "uireload/icons/QueryStats";
import ReceiptFilledIcon from "uireload/icons/ReceiptFilled";
import RestaurantFilledIcon from "uireload/icons/RestaurantFilled";
import RobotFilledIcon from "uireload/icons/RobotFilled";
import SanitizerFilledIcon from "uireload/icons/SanitizerFilled";
import SchoolFilledIcon from "uireload/icons/SchoolFilled";
import SeatFilledIcon from "uireload/icons/SeatFilled";
import ShoppingBagFilledIcon from "uireload/icons/ShoppingBagFilled";
import SmartphoneFilledIcon from "uireload/icons/SmartphoneFilled";
import SpaFilledIcon from "uireload/icons/SpaFilled";
import SportsSoccerFilledIcon from "uireload/icons/SportsSoccerFilled";
import StorefrontFilledIcon from "uireload/icons/StorefrontFilled";
import SubscriptionsFilledIcon from "uireload/icons/SubscriptionsFilled";
import SubwayFilledIcon from "uireload/icons/SubwayFilled";
import TaxiFilledIcon from "uireload/icons/TaxiFilled";
import TempleFilledIcon from "uireload/icons/TempleFilled";
import TrainFilledIcon from "uireload/icons/TrainFilled";
import TrendingUpIcon from "uireload/icons/TrendingUp";
import TruckFilledIcon from "uireload/icons/TruckFilled";
import TvFilledIcon from "uireload/icons/TvFilled";
import WalkFilledIcon from "uireload/icons/WalkFilled";
import WalletFilledIcon from "uireload/icons/WalletFilled";
import WaterDropFilledIcon from "uireload/icons/WaterDropFilled";
import WhistleFilledIcon from "uireload/icons/WhistleFilled";
import WifiIcon from "uireload/icons/Wifi";
import WorkFilledIcon from "uireload/icons/WorkFilled";

import type { ComponentType } from "react";
import type { IconProps } from "uireload";

export type TagIconComponent = ComponentType<IconProps>;

/**
 * Single mapping from the contract's icon keys to uireload icons.
 * Add new icons here only — the catalog data itself stays icon-agnostic.
 */
export const TAG_ICON_COMPONENTS: Record<string, TagIconComponent> = {
  AccountBalance: BankFilledIcon,
  AccountBalanceWallet: WalletFilledIcon,
  AirlineSeatReclineNormal: SeatFilledIcon,
  Apartment: ApartmentFilledIcon,
  Apple: AppleFilledIcon,
  Apps: AppsFilledIcon,
  AutoAwesome: AISparkleFilledIcon,
  Biotech: MicroscopeFilledIcon,
  Bolt: BoltFilledIcon,
  BugReport: BugFilledIcon,
  Build: BuildFilledIcon,
  Business: BusinessFilledIcon,
  Cake: CakeFilledIcon,
  Celebration: CelebrateFilledIcon,
  Chair: ChairFilledIcon,
  Checkroom: HangerIcon,
  ChildCare: BabyFilledIcon,
  Computer: ComputerFilledIcon,
  Construction: ConstructionFilledIcon,
  ContentCut: CutFilledIcon,
  Cookie: CookieFilledIcon,
  CreditCard: CreditCardFilledIcon,
  CurrencyBitcoin: CurrencyBitcoinIcon,
  DeliveryDining: DeliveryFilledIcon,
  Devices: DevicesFilledIcon,
  Diamond: DiamondFilledIcon,
  DirectionsBus: BusFilledIcon,
  DirectionsCar: CarFilledIcon,
  DirectionsWalk: WalkFilledIcon,
  Edit: EditFilledIcon,
  Egg: EggFilledIcon,
  Event: EventFilledIcon,
  FamilyRestroom: FamilyFilledIcon,
  FitnessCenter: DumbbellFilledIcon,
  Flight: FlightFilledIcon,
  FreeBreakfast: BreadFilledIcon,
  Gavel: GavelFilledIcon,
  Groups: GroupsFilledIcon,
  Hiking: HikingFilledIcon,
  Home: HomeFilledIcon,
  Hotel: HotelFilledIcon,
  House: CottageFilledIcon,
  Kitchen: FridgeFilledIcon,
  Laptop: LaptopFilledIcon,
  LiveTv: TvFilledIcon,
  LocalBar: CocktailFilledIcon,
  LocalCafe: CoffeeFilledIcon,
  LocalDining: RestaurantFilledIcon,
  LocalDrink: DrinkFilledIcon,
  LocalFlorist: FlowerFilledIcon,
  LocalGasStation: FuelFilledIcon,
  LocalHospital: HospitalFilledIcon,
  LocalLaundryService: LaundryFilledIcon,
  LocalShipping: TruckFilledIcon,
  LocalTaxi: TaxiFilledIcon,
  LunchDining: BurgerFilledIcon,
  MedicalServices: MedicalKitFilledIcon,
  Medication: PillFilledIcon,
  MenuBook: BookOpenFilledIcon,
  MonetizationOn: CoinFilledIcon,
  MoreHoriz: MoreHorizIcon,
  Movie: MovieFilledIcon,
  Paid: CoinFilledIcon,
  Palette: PaletteFilledIcon,
  Payments: BanknotesFilledIcon,
  Person: PersonFilledIcon,
  PhoneAndroid: SmartphoneFilledIcon,
  Plumbing: FaucetFilledIcon,
  QueryStats: QueryStatsIcon,
  Receipt: ReceiptFilledIcon,
  Restaurant: RestaurantFilledIcon,
  Sanitizer: SanitizerFilledIcon,
  Savings: PiggyBankFilledIcon,
  School: SchoolFilledIcon,
  SelfImprovement: MeditationFilledIcon,
  ShoppingBag: ShoppingBagFilledIcon,
  ShoppingCart: CartFilledIcon,
  ShowChart: LineChartIcon,
  SmartToy: RobotFilledIcon,
  Spa: SpaFilledIcon,
  Sports: WhistleFilledIcon,
  SportsSoccer: SportsSoccerFilledIcon,
  Store: StorefrontFilledIcon,
  Subscriptions: SubscriptionsFilledIcon,
  Subway: SubwayFilledIcon,
  TempleHindu: TempleFilledIcon,
  Theaters: MovieFilledIcon,
  Toll: CoinsFilledIcon,
  Train: TrainFilledIcon,
  TrendingUp: TrendingUpIcon,
  TwoWheeler: MotorcycleFilledIcon,
  VolunteerActivism: HandHeartFilledIcon,
  WaterDrop: WaterDropFilledIcon,
  Wifi: WifiIcon,
  Work: WorkFilledIcon,
};
