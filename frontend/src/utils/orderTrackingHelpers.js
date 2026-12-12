export const ORDER_STEPS = [
  {
    key: "Pending",
    label: "Order Placed",
    shortDesc: "Order received"
  },
  {
    key: "Confirmed",
    label: "Accepted",
    shortDesc: "Confirmed by store"
  },
  {
    key: "Packed",
    label: "Packed",
    shortDesc: "Quality checked & packed"
  },
  {
    key: "Shipped",
    label: "Shipped",
    shortDesc: "Handed to courier"
  },
  {
    key: "Out for Delivery",
    label: "Out for Delivery",
    shortDesc: "Arriving soon"
  },
  {
    key: "Delivered",
    label: "Delivered",
    shortDesc: "Package delivered"
  }
];

export const ORDER_STATUS_OPTIONS = [
  { value: "Pending", label: "Pending (Order Placed)" },
  { value: "Confirmed", label: "Confirmed (Accepted)" },
  { value: "Packed", label: "Packed" },
  { value: "Shipped", label: "Shipped" },
  { value: "Out for Delivery", label: "Out for Delivery" },
  { value: "Delivered", label: "Delivered" },
  { value: "Cancelled", label: "Cancelled" }
];

export const getStatusDisplayLabel = (status = "Pending") => {
  if (status === "Confirmed") return "Accepted & Confirmed";
  if (status === "Pending") return "Order Placed (Pending)";
  return status || "Pending";
};

export const getStatusHeadline = (order) => {
  const status = order?.status || "Pending";
  if (status === "Pending") return "Your order has been placed and is awaiting confirmation.";
  if (status === "Confirmed") return "Great news! Your order has been accepted by Amardeep Dupatta House.";
  if (status === "Packed") return "Your handcrafted dupatta has passed quality checks and is packed.";
  if (status === "Shipped") return "Your order has been shipped and is on its way to you.";
  if (status === "Out for Delivery") return "Your package is out for delivery today!";
  if (status === "Delivered") return "Your order has been delivered. Thank you for shopping with us!";
  if (status === "Cancelled") return "This order was cancelled.";
  return `Current order status: ${status}`;
};

export const formatDateTime = (dateVal) => {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

export const formatShortDate = (dateVal) => {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

export const getStatusClassName = (status = "Pending") =>
  String(status || "pending")
    .toLowerCase()
    .replace(/\s+/g, "-");

export const buildTrackingTimeline = (order) => {
  if (!order) {
    return {
      isCancelled: false,
      currentStepIndex: 0,
      progressPercent: 0,
      steps: [],
      logs: []
    };
  }

  const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
  const historyMap = {};
  history.forEach((entry) => {
    if (entry?.status) {
      historyMap[entry.status] = entry;
    }
  });

  if (order.status === "Cancelled") {
    const cancelledEntry = historyMap["Cancelled"];
    const placedEntry = historyMap["Pending"];

    const cancelSteps = [
      {
        key: "Pending",
        label: "Order Placed",
        shortDesc: placedEntry?.note || "Order received by Amardeep Dupatta House.",
        timestamp: placedEntry?.timestamp || order.createdAt,
        location: placedEntry?.location || "Surat, Gujarat",
        state: "completed"
      },
      {
        key: "Cancelled",
        label: "Cancelled",
        shortDesc: cancelledEntry?.note || order.trackingNote || "Order was cancelled.",
        timestamp: cancelledEntry?.timestamp || order.updatedAt,
        location: cancelledEntry?.location || "Surat, Gujarat",
        state: "cancelled"
      }
    ];

    const logs =
      history.length > 0
        ? [...history].reverse()
        : cancelSteps.map((s) => ({
            status: s.key,
            note: s.shortDesc,
            location: s.location,
            timestamp: s.timestamp
          })).reverse();

    return {
      isCancelled: true,
      currentStepIndex: 1,
      progressPercent: 100,
      steps: cancelSteps,
      logs
    };
  }

  const foundIndex = ORDER_STEPS.findIndex((s) => s.key === order.status);
  const currentStepIndex = foundIndex >= 0 ? foundIndex : 0;

  const steps = ORDER_STEPS.map((step, idx) => {
    const entry = historyMap[step.key];
    let state = "upcoming";
    if (idx < currentStepIndex || order.status === "Delivered") {
      state = "completed";
    } else if (idx === currentStepIndex) {
      state = "active";
    }

    let timestamp = entry?.timestamp || null;
    if (!timestamp && idx === 0) {
      timestamp = order.createdAt;
    } else if (!timestamp && idx === currentStepIndex && currentStepIndex > 0) {
      timestamp = order.updatedAt;
    }

    return {
      ...step,
      state,
      timestamp,
      note: entry?.note || (idx === currentStepIndex && order.trackingNote ? order.trackingNote : step.shortDesc),
      location: entry?.location || ""
    };
  });

  const progressPercent =
    ORDER_STEPS.length > 1
      ? Math.round((currentStepIndex / (ORDER_STEPS.length - 1)) * 100)
      : 0;

  const logs =
    history.length > 0
      ? [...history].reverse()
      : steps
          .filter((s) => s.state === "completed" || s.state === "active")
          .map((s) => ({
            status: s.key,
            note: s.note,
            location: s.location || "Surat, Gujarat",
            timestamp: s.timestamp || order.updatedAt || order.createdAt
          }))
          .reverse();

  return {
    isCancelled: false,
    currentStepIndex,
    progressPercent,
    steps,
    logs
  };
};
