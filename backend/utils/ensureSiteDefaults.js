import Category from "../models/Category.js";
import WebsiteConfig from "../models/WebsiteConfig.js";
import ContentPage from "../models/ContentPage.js";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_CONTENT_PAGES,
  DEFAULT_SITE_SNAPSHOT
} from "./defaultSiteConfig.js";

const clone = (value) => JSON.parse(JSON.stringify(value));

export const normalizeSnapshot = (snapshot = {}) => {
  const defaults = clone(DEFAULT_SITE_SNAPSHOT);

  return {
    theme: {
      ...defaults.theme,
      ...(snapshot.theme || {})
    },
    businessInfo: {
      ...defaults.businessInfo,
      ...(snapshot.businessInfo || {}),
      socialLinks: {
        ...defaults.businessInfo.socialLinks,
        ...(snapshot.businessInfo?.socialLinks || {})
      }
    },
    navigation: {
      ...defaults.navigation,
      ...(snapshot.navigation || {}),
      announcementBar: {
        ...defaults.navigation.announcementBar,
        ...(snapshot.navigation?.announcementBar || {})
      },
      headerLinks: Array.isArray(snapshot.navigation?.headerLinks)
        ? snapshot.navigation.headerLinks
        : defaults.navigation.headerLinks,
      footerColumns: Array.isArray(snapshot.navigation?.footerColumns)
        ? snapshot.navigation.footerColumns
        : defaults.navigation.footerColumns
    },
    homepageSections: Array.isArray(snapshot.homepageSections) &&
      snapshot.homepageSections.length > 0
      ? snapshot.homepageSections
      : defaults.homepageSections
  };
};

export const ensureSiteConfig = async () => {
  let config = await WebsiteConfig.findOne({ key: "main" });

  if (!config) {
    const initial = clone(DEFAULT_SITE_SNAPSHOT);
    config = await WebsiteConfig.create({
      key: "main",
      draft: initial,
      published: clone(initial),
      lastDraftSavedAt: new Date(),
      lastPublishedAt: new Date()
    });
  }

  return config;
};

export const ensureDefaultCategories = async () => {
  const count = await Category.countDocuments();
  if (count === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES);
  }
};

export const ensureDefaultPages = async () => {
  const existing = await ContentPage.find({}, "slug").lean();
  const existingSlugs = new Set(existing.map((p) => p.slug));

  const missing = DEFAULT_CONTENT_PAGES.filter(
    (page) => !existingSlugs.has(page.slug)
  );

  if (missing.length > 0) {
    await ContentPage.insertMany(missing);
  }
};
