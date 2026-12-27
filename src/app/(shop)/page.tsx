import { DepartmentPanels } from "@/components/home/DepartmentPanels";
import { Hero } from "@/components/home/Hero";
import { Meaning } from "@/components/home/Meaning";
import { Rail } from "@/components/home/Rail";
import { Steps } from "@/components/home/Steps";
import { Tape } from "@/components/home/Tape";
import { site } from "@/data/site";
import { liveProducts } from "@/server/shop";

export default async function Home() {
  const products = await liveProducts();
  const photos = products.filter((p) => p.images.length);
  const featured = photos.filter((p) => p.featured);
  return (
    <>
      <h1 className="sr">{site.name}, clothes for men, women and kids</h1>
      <Hero items={(featured.length ? featured : photos).slice(0, 16)} />
      <Tape />
      <DepartmentPanels />
      <Rail items={photos.slice(0, 12)} />
      <Meaning />
      <Steps />
    </>
  );
}
