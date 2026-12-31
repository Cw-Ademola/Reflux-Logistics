import { Applications } from "@/components/admin/applications";
import { NegotiationSettings } from "@/components/admin/negotiation-settings";
import { PricingSettings } from "@/components/admin/pricing-settings";
import { AddressForm } from "@/components/customer/address-form";
import { Dashboard } from "@/components/customer/dashboard";
import { DeliveryForm } from "@/components/customer/delivery-form";
import { ParcelList } from "@/components/customer/parcel-list";
import { ProfileForm } from "@/components/customer/profile-form";
import { RestaurantList } from "@/components/customer/restaurant-list";
import { AssignForm } from "@/components/dispatch/assign-form";
import { DocumentUpload } from "@/components/document-upload";
import { DriverJob } from "@/components/driver/driver-job";
import { ProofForm } from "@/components/driver/proof-form";
import { InvoiceList } from "@/components/invoice-list";
import { MyTown } from "@/components/my-town";
import { OrderList } from "@/components/order-list";
import { PartnerProfile } from "@/components/partner-profile";
import { PhotoBackground } from "@/components/photo-background";
import { MenuManager } from "@/components/restaurant/menu-manager";
import { StaffForm } from "@/components/restaurant/staff-form";
import { SupportForm } from "@/components/support-form";
import { TeamForm } from "@/components/team-form";

export const screens: Record<string, React.ReactNode> = {
  "customer/": <Dashboard />,
  "customer/food": <PhotoBackground src="/images/food.jpg"><RestaurantList /></PhotoBackground>,
  "customer/food-orders": <OrderList />,
  "customer/delivery": <PhotoBackground><DeliveryForm /></PhotoBackground>,
  "customer/deliveries": <ParcelList />,
  "customer/profile": <ProfileForm />,
  "customer/addresses": <AddressForm />,
  "customer/support": <SupportForm />,
  "driver/": <PhotoBackground><DriverJob /></PhotoBackground>,
  "driver/active": <ProofForm />,
  "driver/invoices": <InvoiceList />,
  "driver/documents": <DocumentUpload />,
  "driver/profile": <PartnerProfile />,
  "driver/support": <SupportForm />,
  "restaurant/": <><MyTown /><OrderList forRestaurant /></>,
  "restaurant/menu": <MenuManager />,
  "restaurant/invoices": <InvoiceList />,
  "restaurant/staff": <StaffForm />,
  "restaurant/documents": <DocumentUpload />,
  "restaurant/profile": <PartnerProfile />,
  "restaurant/support": <SupportForm />,
  "dispatch/": <AssignForm />,
  "admin/applications": <Applications />,
  "admin/invoices": <InvoiceList />,
  "admin/settings": <><PricingSettings /><NegotiationSettings /></>,
  "admin/team": <TeamForm />,
};