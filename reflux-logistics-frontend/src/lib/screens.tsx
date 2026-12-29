import { PaymentForm } from "@/components/admin/payment-form";
import { SettingsForms } from "@/components/admin/settings-forms";
import { AddressForm } from "@/components/customer/address-form";
import { Dashboard } from "@/components/customer/dashboard";
import { DeliveryForm } from "@/components/customer/delivery-form";
import { ProfileForm } from "@/components/customer/profile-form";
import { AssignForm } from "@/components/dispatch/assign-form";
import { Availability } from "@/components/driver/availability";
import { DriverProfileForm } from "@/components/driver/profile-form";
import { ProofForm } from "@/components/driver/proof-form";
import { EmptyState } from "@/components/empty-state";
import { PhotoBackground } from "@/components/photo-background";
import { MenuForm } from "@/components/restaurant/menu-form";
import { RestaurantProfileForm } from "@/components/restaurant/profile-form";
import { StaffForm } from "@/components/restaurant/staff-form";
import { SupportForm } from "@/components/support-form";
import { TeamForm } from "@/components/team-form";
import { DocumentUpload } from "@/components/document-upload";
import { Applications } from "@/components/admin/applications";
import { PartnerProfile } from "@/components/partner-profile";
import { RestaurantList } from "@/components/customer/restaurant-list";
import { MenuManager } from "@/components/restaurant/menu-manager";
import { OrderList } from "@/components/order-list";
import { PricingSettings } from "@/components/admin/pricing-settings";
import { DriverJob } from "@/components/driver/driver-job";
import { MyTown } from "@/components/my-town";
import { ParcelList } from "@/components/customer/parcel-list";
import { InvoiceList } from "@/components/invoice-list";

export const screens: Record<string, React.ReactNode> = {
  "customer/": <Dashboard />,
  "customer/food": (
    <PhotoBackground src="/images/food.jpg">
            <RestaurantList />
    </PhotoBackground>
  ),
  "customer/delivery": (
    <PhotoBackground>
      <DeliveryForm />
    </PhotoBackground>
  ),
  "customer/parcel": <ParcelList />,
  "customer/profile": <ProfileForm />,
  "customer/addresses": <AddressForm />,
  "customer/support": <SupportForm />,
  "driver/": <PhotoBackground><DriverJob /></PhotoBackground>,
  "driver/active": <ProofForm />,
  "driver/support": <SupportForm />,
    "restaurant/menu": <MenuManager />,
  "restaurant/staff": <StaffForm />,
  "restaurant/support": <SupportForm />,
  "dispatch/": <AssignForm />,
  "admin/invoices": <InvoiceList />,
  "driver/invoices": <InvoiceList />,
  "restaurant/invoices": <InvoiceList />,
    "admin/settings": <PricingSettings />,
  "admin/team": <TeamForm />,
    "driver/documents": <DocumentUpload />,
  "restaurant/documents": <DocumentUpload />,
    "admin/applications": <Applications />,
      "driver/profile": <PartnerProfile />,
  "restaurant/profile": <PartnerProfile />,
    "customer/food-orders": <OrderList />,
  "restaurant/": <OrderList forRestaurant />,
};