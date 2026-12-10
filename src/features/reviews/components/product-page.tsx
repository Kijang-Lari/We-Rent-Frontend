/* eslint-disable @next/next/no-img-element -- Local design assets preserve the Figma composition. */
import Link from "next/link";
import { reviews } from "../data/reviews";
import { FitSummary, PageHeader, ReviewCard, ReviewCount } from "./review-ui";

export function ProductPageView({ productId }: { productId: string }) {
  return (
    <main className="product-page app-shell">
      <PageHeader />
      <div className="product-layout">
        <figure className="product-hero">
          <img
            src="/images/werent/product.png"
            alt="Black kaftan with embellished gold neckline and sleeves"
          />
          <figcaption>source: Amina Moroccan Abaya</figcaption>
        </figure>
        <div className="product-information">
          <section className="product-intro">
            <h1>Black Kaftan with Embellishment</h1>
            <Link
              className="product-review-link"
              href={`/products/${encodeURIComponent(productId)}/reviews`}
            >
              <img
                src="/images/werent/product-stars.svg"
                alt="3.8 out of 5 stars"
              />
              <ReviewCount productId={productId} />
            </Link>
            <div className="size-row">
              <span>M</span>
              <a href="#size-guide">VIEW SIZE GUIDE</a>
            </div>
          </section>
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
          <section className="product-details" id="size-guide">
            <img
              className="design-line"
              src="/images/werent/detail-line.svg"
              alt=""
            />
            <h2>PRODUCT DETAIL</h2>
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
            <img
              className="design-line"
              src="/images/werent/detail-line.svg"
              alt=""
            />
          </section>
          <section className="review-preview">
            <FitSummary productId={productId} preview />
            <img
              className="preview-line"
              src="/images/werent/preview-line.svg"
              alt=""
            />
            <ReviewCard review={reviews[0]} full />
          </section>
        </div>
      </div>
      <footer className="rent-bar">
        <div>
          <span>Rent Fee</span>
          <p>Rp 300.000/4 Day</p>
        </div>
        <button type="button" disabled title="Checkout is not available yet">
          ADD
        </button>
      </footer>
    </main>
  );
}
