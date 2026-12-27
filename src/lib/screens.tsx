import { AddressForm } from "@/components/customer/address-form";
import { Dashboard } from "@/components/customer/dashboard";
import { DeliveryForm } from "@/components/customer/delivery-form";
import { ProfileForm } from "@/components/customer/profile-form";
import { TeamForm } from "@/components/team-form";
import { Availability } from "@/components/driver/availability";
import { DriverProfileForm } from "@/components/driver/profile-form";
import { ProofForm } from "@/components/driver/proof-form";
import { SupportForm } from "@/components/support-form";
import { MenuForm } from "@/components/restaurant/menu-form";
import { RestaurantProfileForm } from "@/components/restaurant/profile-form";
import { StaffForm } from "@/components/restaurant/staff-form";
import { PaymentForm } from "@/components/admin/payment-form";
import { SettingsForms } from "@/components/admin/settings-forms";
import { AssignForm } from "@/components/dispatch/assign-form";

export const screens: Record<string, React.ReactNode> = {
  "customer/": <Dashboard />,
  "customer/delivery": <DeliveryForm />,
  "customer/profile": <ProfileForm />,
  "customer/addresses": <AddressForm />,
  "admin/team": <TeamForm />,
    "driver/": <Availability />,
  "driver/active": <ProofForm />,
  "driver/profile": <DriverProfileForm />,
  "driver/support": <SupportForm />,
  "customer/support": <SupportForm />,
    "restaurant/menu": <MenuForm />,
  "restaurant/staff": <StaffForm />,
  "restaurant/profile": <RestaurantProfileForm />,
  "restaurant/support": <SupportForm />,
    "dispatch/": <AssignForm />,
  "admin/invoices": <PaymentForm />,
  "admin/settings": <SettingsForms />,
};