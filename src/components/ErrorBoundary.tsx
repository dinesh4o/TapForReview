import React from "react";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "Unexpected rendering error",
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Storefront ErrorBoundary caught error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            padding: 24,
            background: "#faf9f7",
            color: "#141413",
            fontFamily: "Inter, sans-serif",
            textAlign: "center",
          }}
        >
          <div
            style={{
              maxWidth: 460,
              background: "#ffffff",
              border: "1px solid #e6e5e2",
              borderRadius: 18,
              padding: "28px 24px",
            }}
          >
            <h1 style={{ margin: "0 0 10px", fontSize: 22, fontWeight: 600 }}>
              TapForReview Storefront
            </h1>
            <p style={{ margin: "0 0 18px", fontSize: 14, color: "#52504c", lineHeight: 1.55 }}>
              A graphics context issue occurred in your browser. Reload below or order directly on
              WhatsApp at +91 91501 14327.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={{
                  padding: "11px 20px",
                  borderRadius: 999,
                  border: 0,
                  background: "#141413",
                  color: "#ffffff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Reload Store
              </button>
              <a
                href="https://wa.me/919150114327"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: "11px 20px",
                  borderRadius: 999,
                  border: "1px solid #d5d3cd",
                  background: "#ffffff",
                  color: "#141413",
                  fontSize: 13,
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Order on WhatsApp
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
