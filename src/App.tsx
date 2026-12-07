import { Component, lazy, Suspense, useEffect, useState } from "react";
import type { ErrorInfo, ReactNode } from "react";
import "./App.css";

const RemoteAccounts = lazy(() => import("remote_a/App"));
const RemoteCards = lazy(() => import("remote_cards/App"));

type Page = "home" | "remote_a" | "remote_cards" | "not_found";
const unused = 1;
const navigation: { page: Page; path: string; label: string; icon: string }[] =
  [
    { page: "home", path: "/", label: "Tổng quan", icon: "◫" },
    { page: "remote_a", path: "/remote_a", label: "Tài khoản", icon: "▤" },
    { page: "remote_cards", path: "/remote_cards", label: "Thẻ", icon: "▣" },
  ];

function pageFromPath(path: string): Page {
  switch (path.replace(/\/+$/, "") || "/") {
    case "/":
      return "home";
    case "/remote_a":
      return "remote_a";
    case "/remote_cards":
      return "remote_cards";
    default:
      return "not_found";
  }
}

class RemoteErrorBoundary extends Component<
  { children: ReactNode; page: Page },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Không tải được remote:", error, info);
  }

  componentDidUpdate(previous: Readonly<{ children: ReactNode; page: Page }>) {
    if (previous.page !== this.props.page && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="page-message" role="alert">
          <h2>Không tải được chức năng này</h2>
          <p>Kiểm tra remote tương ứng đang chạy, sau đó tải lại trang.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Tải lại
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

function Home({ navigate }: { navigate: (path: string) => void }) {
  return (
    <div className="home-page">
      <div className="welcome-panel">
        <span className="eyebrow">ADMIN DASHBOARD 22</span>
        <h2>Chào mừng trở lại</h2>
        <p>Chọn một chức năng ở thanh bên để tải ứng dụng tương ứng khi cần.</p>
      </div>
      <div className="feature-grid">
        <a
          href="/remote_a"
          onClick={(event) => {
            event.preventDefault();
            navigate("/remote_a");
          }}
          className="feature-card"
        >
          <span className="feature-icon">▤</span>
          <span className="feature-title">Tài khoản</span>
          <span className="feature-description">
            Xem danh sách và trạng thái tài khoản mẫu.
          </span>
          <span className="feature-link">
            Mở chức năng <span aria-hidden="true">→</span>
          </span>
        </a>
        <a
          href="/remote_cards"
          onClick={(event) => {
            event.preventDefault();
            navigate("/remote_cards");
          }}
          className="feature-card"
        >
          <span className="feature-icon">▣</span>
          <span className="feature-title">Thẻ</span>
          <span className="feature-description">
            Xem các thẻ và trạng thái phát hành mẫu.
          </span>
          <span className="feature-link">
            Mở chức năng <span aria-hidden="true">→</span>
          </span>
        </a>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>(() =>
    pageFromPath(window.location.pathname),
  );

  useEffect(() => {
    const handlePopState = () =>
      setPage(pageFromPath(window.location.pathname));
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function navigate(path: string) {
    if (window.location.pathname !== path)
      window.history.pushState(null, "", path);
    setPage(pageFromPath(path));
  }

  const current = navigation.find((item) => item.page === page);

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="/"
          onClick={(event) => {
            event.preventDefault();
            navigate("/");
          }}
        >
          <span className="brand-mark">A</span>
          <span>
            <strong>Admin Portal</strong>
            <small>Micro Frontends</small>
          </span>
        </a>
        <div className="sidebar-section">ĐIỀU HƯỚNG</div>
        <nav aria-label="Điều hướng chính">
          {navigation.map((item) => (
            <a
              key={item.path}
              href={item.path}
              className={`nav-item${page === item.page ? " active" : ""}`}
              aria-current={page === item.page ? "page" : undefined}
              onClick={(event) => {
                if (
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                event.preventDefault();
                navigate(item.path);
              }}
            >
              <span className="nav-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-footer">Demo Module Federation</div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb">
            Admin <span>/</span>{" "}
            <strong>{current?.label ?? "Không tìm thấy"}</strong>
          </div>
          <div className="profile">
            <span className="profile-avatar">AD</span> Quản trị viên
          </div>
        </header>
        <main className="main-content">
          <div className="page-heading">
            <div>
              <span className="eyebrow">KHÔNG GIAN QUẢN TRỊ</span>
              <h1>{current?.label ?? "Không tìm thấy trang"}</h1>
            </div>
            {page !== "home" && page !== "not_found" && (
              <span className="route-tag">/{page}</span>
            )}
          </div>
          <RemoteErrorBoundary page={page}>
            <Suspense
              fallback={
                <div className="page-message" role="status">
                  Đang tải chức năng...
                </div>
              }
            >
              {page === "home" && <Home navigate={navigate} />}
              {page === "remote_a" && <RemoteAccounts />}
              {page === "remote_cards" && <RemoteCards />}
              {page === "not_found" && (
                <div className="page-message">
                  <h2>Không tìm thấy trang</h2>
                  <p>Chọn một mục trong thanh điều hướng để tiếp tục.</p>
                </div>
              )}
            </Suspense>
          </RemoteErrorBoundary>
        </main>
      </div>
    </div>
  );
}
