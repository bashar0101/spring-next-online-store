import { ButtonLink } from "./ui";

export function NotFoundMessage() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-semibold">We could not find this page</h1>
      <p className="mb-8 mt-3 text-soft">The link may be old, or the perfume is no longer in the shop.</p>
      <ButtonLink href="/shop">See all perfumes</ButtonLink>
    </div>
  );
}
