import React from "react";
import NavBar from "../../components/NavBar";
import logo from "../../assets/tsitools.png";
import "./AboutPage.css";

function AboutPage() {
  return (
    <>
      <meta name="description" content="О проекте TSITools"></meta>
      <NavBar />
      <main className="content info-page about-page">
        <header className="about-page__intro">
          <div className="about-page__brand">
            <img className="about-page__logo" src={logo} alt="TSITools" />
            <h1>TSITools</h1>
          </div>
          <p className="about-page__byline">Made by Aidar Yrysov in 2025</p>
        </header>
        <div className="about-text">
          <h1>О проекте TSITools</h1>
          <p>
            TSITools - cайт, созданный специально для студентов TSI
            (Инновационного Колледжа при АУЦА). Он включает в себя множество
            удобных инструментов для студентов, например калькулятор GPA,
            ИИ-генератор объяснительных и аффирмации.
          </p>

          <h2>Почему был создан TSITools?</h2>
          <p>
            Мне не нравится Excel. В общем, у TSI была Excel-таблица для
            подсчёта GPA, и хотя она работала вполне нормально, я никогда не был
            большим поклонником Excel (да и никто особо не является). Поэтому в
            начале первого курса я решил сделать собственную версию для личного
            пользования. Но потом подумал: зачем останавливаться на этом? Можно
            ведь создать полезный набор инструментов для всех студентов
            колледжа. В конце концов, мне нравится помогать людям. Так и
            появился TSITools.
          </p>

          <h2>Этот проект был сделан для какого-то задания?</h2>
          <p>
            Нет. Весь смысл этого проекта - помогать студентам, а не получать
            оценки.
          </p>

          <h2>У меня есть предложение для сайта.</h2>
          <p>
            Я буду рад любым предложениям и идеям для будущих обновлений.
            Связаться со мной можно через ссылки на моём{" "}
            <a href="https://aidartheklutz.github.io" target="_none">
              личном сайте
            </a>
            , по электронной почте{" "}
            <a href="mailto:aid4r@proton.me" target="_none">
              aid4r@proton.me
            </a>{" "}
            или через{" "}
            <a href="https://t.me/tsitools_updates" target="_none">
              Telegram-канал проекта
            </a>
            .
          </p>

          <h2>Почему домен такой длинный?</h2>
          <p>
            Если вы не знаете, что такое домен, то это, по сути, адрес сайта (в
            данном случае tsitools.vercel.app). Он такой длинный просто потому,
            что я не могу позволить себе красивый домен верхнего уровня вроде
            tsitools.com или tsitools.net, поэтому использую бесплатный хостинг
            под названием Vercel. Почему именно Vercel? Потому что его легко
            подключить к GitHub-репозиторию этого проекта и разместить сайт.
            Честно говоря, кроме хостинга я практически не использую другие
            возможности Vercel.
          </p>
        </div>
        <div className="about-text" style={{ marginTop: 20 }}>
          <h1>Об авторе</h1>
          <p>
            Меня зовут Айдар. Сейчас я учусь в группе SEST-2-25, а на первом
            курсе учился в ES-1-25. Если интересно, можете посетить{" "}
            <a href="https://aidartheklutz.github.io" target="_none">
              мой сайт
            </a>
            , а также мой{" "}
            <a href="https://t.me/theklutzcomm" target="_none">
              Telegram-канал
            </a>
            , чтобы узнать обо мне больше. Спасибо, что пользуетесь моим
            проектом!
          </p>
        </div>

        <div className="about-text" style={{ marginTop: 20 }}>
          <h1>Благодарности</h1>
          <p>
            <b>Молдалиев Искендер:</b> за идеи и предложения. <br />
            <b>Мисс Алина Мовшук:</b> за предоставление таблиц для создания
            калькуляторов GPA второго и третьего курсов. <br />
            <b>Булава Илья:</b> за то, что в далёком 2024-м году научил меня
            работать с CSS.
          </p>
        </div>
      </main>
    </>
  );
}

export default AboutPage;
