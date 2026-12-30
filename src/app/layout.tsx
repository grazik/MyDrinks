import type { Metadata } from "next";
import { Montserrat, Lato } from "next/font/google";
import "../styles/index.scss";
import { Header } from "@/src/components/organisms/Header/Header";
import { OrderAlerts } from "@/src/components/organisms/OrderAlerts/OrderAlerts";
import { OrderAlertsProvider } from "@/src/contexts/OrderAlertsContext/OrderAlertsProvider";
import { SoldOutProvider } from "@/src/contexts/SoldOutContext/SoldOutProvider";
import { getUserDto } from "@/lib/auth/getUserDto";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-heading", // Define CSS variable name
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-body", // Define CSS variable name
});

export const metadata: Metadata = {
  title: {
    template: "%s | MyDrinks",
    absolute: "MyDrinks",
  },
  description: "MyDrinks by Graziu. Webpage containing cocktails recipes",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getUserDto();

  return (
    <html lang="en">
      <body className={`${lato.variable} ${montserrat.variable}`}>
        <OrderAlertsProvider userId={user?.sub ?? null}>
          <SoldOutProvider>
            <Header />
            <OrderAlerts />
            {children}
          </SoldOutProvider>
        </OrderAlertsProvider>
      </body>
    </html>
  );
}
