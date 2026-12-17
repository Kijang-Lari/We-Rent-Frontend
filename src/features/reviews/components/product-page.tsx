/* eslint-disable @next/next/no-img-element -- Local design assets preserve the Figma composition. */
"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getProduct } from "../services/product.service";
import { usesMockReviews } from "../services/review-summary.config";
import { PageHeader } from "./review-ui";
import { ProductReviewLink, ProductReviews } from "./product-reviews";

export function ProductPageView({ productId }: { productId: string }) {
  const {
    data: product,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ["product", productId],
    queryFn: ({ signal }) => getProduct(productId, signal),
    retry: false,
  });
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const mock = usesMockReviews();
  if (!product)
    return (
      <main className="product-page app-shell">
        <PageHeader />
        {isPending ? (
          <p role="status">Loading product…</p>
        ) : (
          <div role="alert">
            Unable to load product.{" "}
            <button type="button" onClick={() => refetch()}>
              Try again
            </button>
          </div>
        )}
      </main>
    );
  return (
    <main className="product-page app-shell">
      <PageHeader />
      <div className="product-layout">
        <figure className="product-hero">
          {product.imageUrl && failedImage !== product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              onError={() => setFailedImage(product.imageUrl)}
            />
          ) : (
            <p role="status">Product image unavailable.</p>
          )}
          {mock && <figcaption>source: Amina Moroccan Abaya</figcaption>}
        </figure>
        <div className="product-information">
          <section className="product-intro">
            <h1>{product.name}</h1>
            <ProductReviewLink productId={productId} />
            <button
              className="add-review-cta"
              type="button"
              onClick={() => {
                window.dispatchEvent(new Event("werent:add-review"));
                window.setTimeout(() => {
                  document
                    .getElementById("review-form")
                    ?.scrollIntoView({ behavior: "smooth", block: "center" });
                }, 0);
              }}
            >
              Add fit feedback
            </button>
            {mock && (
              <div className="size-row">
                <span>M</span>
                <a href="#size-guide">VIEW SIZE GUIDE</a>
              </div>
            )}
          </section>
          {mock && (
            <section className="designer-section">
              <img
                className="design-line"
                src="/images/werent/designer-line.svg"
                alt=""
              />
              <div className="section-heading">
                <h2>DESIGNERS</h2>
                <span>VIEW THE COLLECTION</span>
              </div>
              <img
                className="designer-image"
                src="/images/werent/designer.png"
                alt="Designer collection"
              />
            </section>
          )}
          <section className="product-details" id="size-guide">
            <img
              className="design-line"
              src="/images/werent/detail-line.svg"
              alt=""
            />
            <h2>PRODUCT DETAIL</h2>
            {product.description && <p>{product.description}</p>}
            {mock && (
              <>
                <dl>
                  <div>
                    <dt>FABRIC</dt>
                    <dd>SILK</dd>
                  </div>
                  <div>
                    <dt>FIT</dt>
                    <dd>TRUE TO SIZE</dd>
                  </div>
                </dl>
                <h3>SIZE GUIDE</h3>
                <table>
                  <thead>
                    <tr>
                      <th>SIZE</th>
                      <th>BUST</th>
                      <th>LENGTH</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>M</td>
                      <td>78 cm</td>
                      <td>89 cm</td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}
            <img
              className="design-line"
              src="/images/werent/detail-line.svg"
              alt=""
            />
          </section>
          <ProductReviews productId={productId} />
        </div>
      </div>
      <footer className="rent-bar">
        <div>
          <span>Rent Fee</span>
          <p>
            {new Intl.NumberFormat("id-ID", {
              style: "currency",
              currency: "IDR",
              maximumFractionDigits: 0,
            }).format(product.rentalPrice)}
            /{product.rentalDurationDays} Day
          </p>
        </div>
        <button type="button" disabled title="Checkout is not available yet">
          ADD
        </button>
      </footer>
    </main>
  );
}
