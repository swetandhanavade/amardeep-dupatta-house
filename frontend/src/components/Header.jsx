
import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Search,
  UserRound,
  ShoppingBag,
  Menu,
  X,
  ChevronDown
} from "lucide-react";

import { useStore } from "../context/StoreContext";

export default function Header() {
  const { cartCount } = useStore();

  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [collectionOpen, setCollectionOpen] = useState(false);

  const navigate = useNavigate();

  const categories = [
    "All Collections",
    "Bridal Dupatta",
    "Bandhani",
    "Designer Dupatta",
    "Floral Dupatta",
    "White Embroidery",
    "Red Net Dupatta",
    "Party Wear"
  ];

  const closeMenu = () => {
    setMenu(false);
    setCollectionOpen(false);
  };

  const submit = (e) => {
    e.preventDefault();

    if (!search.trim()) return;

    navigate(
      `/products?search=${encodeURIComponent(search.trim())}`
    );

    closeMenu();
  };

  const openCategory = (category) => {
    const categorySlugs = {
      "Bridal Dupatta": "bridal-dupatta",
      Bandhani: "bandhani",
      "Designer Dupatta": "designer-dupatta",
      "Floral Dupatta": "floral-dupatta",
      "White Embroidery": "white-embroidery",
      "Red Net Dupatta": "red-net-dupatta",
      "Party Wear": "party-wear"
    };

    if (category === "All Collections") {
      navigate("/collections");
    } else {
      navigate(`/collections/${categorySlugs[category]}`);
    }

    closeMenu();
  };

  return (
    <>
      <div className="announcement">
        ✦ &nbsp; CELEBRATE EVERY MOMENT WITH TIMELESS WEAVES &nbsp; ✦
      </div>

      <header className="site-header">
        <div className="header-main container">

          {/* MOBILE MENU */}
          <button
            className="icon-button mobile-menu"
            onClick={() => setMenu(!menu)}
            aria-label="Toggle menu"
          >
            {menu ? <X /> : <Menu />}
          </button>

          {/* BRAND LOGO */}
          <Link
            to="/"
            className="brand brand-logo"
            aria-label="Amardeep Dupatta House home"
            onClick={closeMenu}
          >
            <img
              src="/amardeep-logo.png"
              alt="Amardeep Dupatta House"
            />
          </Link>

          {/* SEARCH */}
          <form className="search-box" onSubmit={submit}>
            <Search size={18} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dupattas..."
            />
          </form>

          {/* HEADER ACTIONS */}
          <div className="header-actions">

            <Link
              className="icon-button"
              to="/account"
              aria-label="My Account"
              onClick={closeMenu}
            >
              <UserRound />
            </Link>

            <Link
              className="icon-button bag-link"
              to="/cart"
              aria-label="Shopping bag"
              onClick={closeMenu}
            >
              <ShoppingBag />

              {cartCount > 0 && <b>{cartCount}</b>}
            </Link>

            <a
              className="concierge"
              href="https://wa.me/918696386967"
              target="_blank"
              rel="noreferrer"
            >
              ♡ &nbsp; CONCIERGE
            </a>

          </div>
        </div>

        {/* MAIN NAVIGATION */}
        <nav className={`main-nav ${menu ? "open" : ""}`}>

          <NavLink to="/" onClick={closeMenu}>
            HOME
          </NavLink>

          {/* COLLECTION DROPDOWN */}
          <div className="collection-dropdown">

            <button
              type="button"
              className={`collection-trigger ${
                collectionOpen ? "active" : ""
              }`}
              onClick={() => setCollectionOpen(!collectionOpen)}
              aria-expanded={collectionOpen}
            >
              COLLECTION

              <ChevronDown
                size={15}
                className={collectionOpen ? "rotate-arrow" : ""}
              />
            </button>

            {collectionOpen && (
              <div className="collection-menu">
                {categories.map((category) => (
                  <button
                    type="button"
                    key={category}
                    onClick={() => openCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}

          </div>

          {/* NEW ARRIVALS */}
          <Link
            to="/products?collection=New%20Arrivals"
            onClick={closeMenu}
          >
            NEW ARRIVALS
          </Link>

          {/* BEST SELLERS */}
          <Link
            to="/products?collection=Best%20Sellers"
            onClick={closeMenu}
          >
            BEST SELLERS
          </Link>

          <NavLink to="/about" onClick={closeMenu}>
            ABOUT US
          </NavLink>

          <NavLink to="/contact" onClick={closeMenu}>
            CONTACT
          </NavLink>

        </nav>
      </header>
    </>
  );
}
