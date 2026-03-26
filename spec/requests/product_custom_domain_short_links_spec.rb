# frozen_string_literal: true

require "spec_helper"

describe "Product custom domain short links", type: :request do
  let(:product) { create(:product, unique_permalink: "shortlinkprod") }
  let!(:custom_domain) { create(:custom_domain, domain: "www.example.net", user: nil, product:) }

  it "serves the product page at /l/:permalink" do
    get "/l/#{product.unique_permalink}", headers: { "HOST" => custom_domain.domain }

    expect(response).to have_http_status(:success)
  end

  it "serves the product page at /l/:permalink/:code and noindexes discount URLs" do
    get "/l/#{product.unique_permalink}/SAVE10", headers: { "HOST" => custom_domain.domain }

    expect(response).to have_http_status(:success)
    expect(response.headers["X-Robots-Tag"]).to eq("noindex")
  end
end
