export type Section = { slug: string; label: string; empty: string };
export type Portal = { name: string; sections: Section[] };

const s = (slug: string, label: string, empty: string): Section => ({ slug, label, empty });

// The first section (slug "") is each portal's home.
export const portals: Record<string, Portal> = {
  customer: { name: "Customer", sections: [
    s("", "Dashboard", "Choose Reflux Food or Reflux Delivery from the menu."),
    s("food", "Reflux Food", "Restaurants near you will appear here."),
    s("delivery", "Reflux Delivery", "The delivery booking form will appear here."),
    s("food-orders", "Food orders", "Your food orders will appear here."),
    s("deliveries", "Delivery history", "Your parcel deliveries will appear here."),
    s("addresses", "Saved addresses", "Your saved addresses will appear here."),
    s("profile", "Profile", ""),
    s("notifications", "Notifications", "Your notifications will appear here."),
    s("support", "Support", ""),
    s("settings", "Settings", "Your settings will appear here."),
  ]},
  driver: { name: "Driver", sections: [
    s("", "Job offers", "New delivery offers will appear here."),
    s("active", "Active job", "Your current delivery will appear here."),
    s("earnings", "Earnings", "Earnings from completed jobs will appear here."),
    s("invoices", "Commission invoices", "Your monthly invoices will appear here."),
    s("profile", "Profile", ""),
    s("notifications", "Notifications", "Your notifications will appear here."),
    s("support", "Support", ""),
    s("documents", "Documents", ""),
  ]},
  restaurant: { name: "Restaurant", sections: [
    s("", "Orders", "Incoming orders will appear here."),
    s("menu", "Menu", "Your categories, food and drinks will appear here."),
    s("history", "Order history", "Past orders will appear here."),
    s("sales", "Sales reports", "Sales will appear here."),
    s("invoices", "Commission invoices", "Your monthly invoices will appear here."),
    s("staff", "Staff", "Your staff accounts will appear here."),
    s("profile", "Profile", ""),
    s("reviews", "Reviews", "Customer reviews will appear here."),
    s("notifications", "Notifications", "Your notifications will appear here."),
    s("support", "Support", ""),
    s("documents", "Documents", ""),
  ]},
  dispatch: { name: "Dispatcher", sections: [
    s("", "Assignments", "Deliveries waiting for a driver will appear here."),
    s("drivers", "Drivers", "Online drivers will appear here."),
    s("active", "Active deliveries", "Deliveries in progress will appear here."),
    s("failed", "Failed and delayed", "Deliveries needing help will appear here."),
  ]},
  admin: { name: "Admin", sections: [
    s("", "Overview", "Platform figures will appear once there is real data."),
    s("applications", "Applications", "Driver and restaurant applications will appear here."),
    s("customers", "Customers", "Customers will appear here."),
    s("drivers", "Drivers", "Drivers will appear here."),
    s("restaurants", "Restaurants", "Restaurants will appear here."),
    s("orders", "Food orders", "Food orders will appear here."),
    s("deliveries", "Deliveries", "Deliveries will appear here."),
    s("invoices", "Invoices", "Partner commission invoices will appear here."),
    s("refunds", "Refunds", "Refunds will appear here."),
    s("complaints", "Complaints", "Complaints will appear here."),
    s("reports", "Reports", "Financial reports will appear here."),
    s("audit-logs", "Audit logs", "Account activity will appear here."),
    s("settings", "Settings", "Pricing, service areas and commission rates will appear here."),
    s("team", "Team accounts", ""),
  ]},
};