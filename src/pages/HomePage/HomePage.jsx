import logo from "../../assets/tsitools.png";
import "./HomePage.css";
import { mainPages } from "../../assets/pageList";
import { NavLink } from "react-router";
import NavBar from "../../components/NavBar";

export function HomePage() {
  return (
    <>
      <NavBar />
      <div className="content">
        <div className="title">
          <img id="title" src={logo} alt="TSITools" />
          <div>
            <h1 id="title">TSITools</h1>
            <p id="title">For students – by a student</p>
          </div>
        </div>
        <div className="center-0 info" style={{ gap: 10 }}>
          <div>
            <NavLink style={{ textDecoration: 0 }} to={"about"}>
              <i className="bi bi-info-circle-fill"></i> Информация о проекте
            </NavLink>
          </div>
          <div>
            <a
              href="https://t.me/tsitools_updates"
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: 0 }}
            >
              <i className="bi bi-telegram"></i> Telegram-канал проекта
            </a>
          </div>
        </div>
        <div className="center-0">
          <div className="page-grid">
            <NavLink
              to="/profile"
              className="page-grid-tile-link profile-grid-card-link"
            >
              <div className="page-grid-tile profile-grid-card">
                <div className="profile-grid-card-icon" aria-hidden="true">
                  <i className="bi bi-person-fill"></i>
                </div>
                <div>
                  <p className="page-grid-tile-title">Мой профиль (BETA)</p>
                  <p>Ваше расписание и напоминания в одном месте</p>
                </div>
                <i
                  className="bi bi-chevron-right profile-grid-card-chevron"
                  aria-hidden="true"
                ></i>
              </div>
            </NavLink>
            {mainPages.map((page) => {
              return (
                <NavLink
                  key={page.id}
                  to={`/${page.path}`}
                  className="page-grid-tile-link"
                >
                  <div className="page-grid-tile">
                    <p className="page-grid-tile-title">
                      {page.icon} {page.title}
                    </p>
                    <p>{page.description}</p>
                  </div>
                </NavLink>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
