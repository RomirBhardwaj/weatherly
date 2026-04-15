const search = document.querySelector("#nav-search-container");
const search_input = document.querySelector("#nav-search-input");
const search_options_div = document.querySelector("#search-options-div");
const units = document.querySelectorAll(".unit");
const menu = document.getElementById("menu");
const ham = document.getElementById("hamburger");
const sidebar = document.getElementById("sidebar");
let arr = [];       
loader = document.querySelector("#loader-wrapper");
section = document.querySelector("#weather-section");
console.log(units);
const slider = document.querySelector(".toggle-slider");
let city, country;
let latitude, longitude;

//api vars
let unit = "metric",
  lang = "en";
//search variables
let place = "delhi",
  cords;
let prev;
let url = `https://api.openweathermap.org/data/2.5/weather?q=${place}&appid=ec07de31902a8e33fd2776498b96da02&units=${unit}&lang=${lang}`;
let url2 = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=ec07de31902a8e33fd2776498b96da02&units=${unit}&lang=${lang}`;

//flag
let flag = 0;
//wind variables
let speed, deg;

//visibility
let visibility;

//sunrise & sunset
let sunrise, sunset;

//weather variables
let description, icon, weather_id;
//main
let temp, feels_like, temp_max, humidity, pressure;

//search input focus on click anywhere in the search conatiner
search.addEventListener("click", () => {
  search_input.focus();
  if (search_input.placeholder === "Search for a location") {
    search_options_div.style.display = "flex";
    search_options_div.style.top = "100%";
    search_options_div.style.zIndex = "10";
    search_options_div.style.opacity = "1";
  }
});

//search options div
document.addEventListener("click", (e) => {
  if (e.target.id === "nav-browse-logo-div" || e.target.id === "browse-icon") {
    search_options_div.style.display = "flex";
    search_options_div.style.top = "100%";
    search_options_div.style.zIndex = "10";
    search_options_div.style.opacity = "1";
  } else {
    search_options_div.style.display = "none";
  }
});
document.addEventListener("click", (e) => {
  if (e.target.id === "search-option-1") {
    search_input.placeholder = "eg:  28.612894,77.229446";
    search_options_div.style.display = "none";
    flag = 1;
  } else if (e.target.id === "search-option-2") {
    search_input.placeholder = "eg: Mumbai,India";
    search_options_div.style.display = "none";
    flag = 0;
  }
});

// crazy searching logic script
async function searchfun() {
  try {
    prev = city;
    prevloc(prev);
    place = search_input.value.trim();
    console.log(place);

    if (!place) {
      alert("Please enter a location.");
      return;
    }

    await fun(); // ✅ only call
  } catch (error) {
    alert(error.message || "Wrong location");
    place = prev;
  } finally {
    search_input.value = "";
  }
}

// search icon enter
document.addEventListener("click", (e) => {
  if (e.target.id === "search-icon" || e.target.id === "nav-search-logo-div") {
    searchfun();
  }
});

// search input enter
search_input.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    searchfun();
  }
});

//unit toggle animation...
units.forEach((btn, index) => {
  btn.addEventListener("click", () => {
    units.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    if (index === 1) {
      slider.style.transform = "translateX(40px)";
      unit = "imperial";
      fun();
    } else {
      slider.style.transform = "translateX(0)";
      unit = "metric";
      fun();
    }
  });
});

//language toggle script
lang = document.getElementById("language-select").value;
document.getElementById("language-select").addEventListener("change", (e) => {
  lang = e.target.value;
  fun();
});

//date and day
const now = new Date();

const dayNum = String(now.getDate()).padStart(2, "0");
const monthName = now.toLocaleString("en-US", { month: "long" });
const fullYear = now.getFullYear();
const weekDayName = now.toLocaleString("en-US", { weekday: "long" });

const finalDateString = `${dayNum} ${monthName}, ${fullYear} ${weekDayName}`;

console.log(finalDateString);
document.getElementById("dandd").innerText = finalDateString;

// hamburger menu + sidebar
menu.addEventListener("click", (e) => {
  if (e.target.closest("#menu") || e.target.closest("#hamburger")) {
    sidebar.classList.toggle("bahar");
  }
});

//prevloc function
function prevloc(para) {
  if (!arr.includes(para)) {
    if (arr.length > 5) {
      sidebar.children[1].remove();
      arr.splice(0, 1);
    }
    const pre = document.createElement("div");
    pre.classList.add("prev-location-weather");
    arr.push(para);
    pre.innerHTML = para;
    pre.setAttribute("data-location",para) //or we can use pre.dataset.location=para
    sidebar.appendChild(pre);
  }
}

// previous location event listner
sidebar.addEventListener("click",(e)=>{
if (e.target.classList.contains("prev-location-weather")){
  search_input.value=e.target.dataset.location;
  searchfun()
}

},false)

async function fun() {
  const a = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${place}&appid=ec07de31902a8e33fd2776498b96da02&units=${unit}&lang=${lang}`,
  );
  const b = await a.json();

  // ✅ 🔥 CRITICAL VALIDATION
  if (!a.ok || String(b.cod) !== "200") {
    throw new Error("Wrong location");
  }

  section.style.display = "none";
  loader.style.display = "flex";

  const utcMs = b.dt * 1000;
  const offsetMs = b.timezone * 1000;
  const localTime = new Date(utcMs + offsetMs);

  const formattedTime = localTime.toLocaleTimeString("en-US", {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  document.getElementById("updated-time").innerText =
    "Updated • " + formattedTime;

  //location
  city = b.name;
  console.log(city);
  if (city) {
    document.getElementById("city").innerText = city;
  }
  if ("country" in b.sys) {
    country = b.sys.country;
    console.log(country);
    document.getElementById("country").innerText = ", " + country;
  } else {
    document.getElementById("country").innerText = "";
  }

  //  weathers
  description = b.weather[0].description;
  document.getElementById("weather-description").innerText = description;

  icon = b.weather[0].icon;
  console.log(icon);
  document.getElementById("weather-icon").src =
    `assets/weather-icons-master/design/fill/openweathermap/${icon}.svg`;

  //main
  temp = Math.round(b.main.temp);
  if (unit == "metric")
    document.getElementById("temperature").innerText = temp + "°C";
  else document.getElementById("temperature").innerText = temp + "°F";

  feels_like = Math.round(b.main.feels_like);
  if (unit == "metric")
    document.getElementById("feels-like").innerText = feels_like + "°C";
  else document.getElementById("feels-like").innerText = feels_like + "°F";

  temp_max = Math.round(b.main.temp_max);
  if (unit == "metric")
    document.getElementById("max-temp").innerText = temp_max + "°C";
  else document.getElementById("max-temp").innerText = temp_max + "°F";

  temp_min = Math.round(b.main.temp_min);
  if (unit == "metric")
    document.getElementById("min-temp").innerText = temp_min + "°C";
  else document.getElementById("min-temp").innerText = temp_min + "°F";

  //main humidity
  humidity = Math.round(b.main.humidity);
  document.getElementById("humidity").innerText = humidity + " " + "%";

  //clouds
  clouds = Math.round(b.clouds.all);
  document.getElementById("clouds").innerText = clouds + "%";

  //wind
  speed = b.wind.speed;
  if (unit == "metric")
    document.getElementById("speed").innerText =
      Math.round(((speed * 18) / 5) * 100) / 100 + " " + "km/h";
  else
    document.getElementById("speed").innerText =
      Math.round(speed) + " " + "mph";
  deg = b.wind.deg;
  document.getElementById("degree").innerText = deg + "°";
  drawCompass(deg);

  //sunrise and sunset
  sunrise = new Date(b.sys.sunrise * 1000);
  console.log(sunrise);
  const sunriseTime = new Date(sunrise); // your sunrise value

  const formattedSunrise = sunriseTime.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  console.log(formattedSunrise);
  document.getElementById("sunrise").innerHTML = formattedSunrise;
  //sunrise and sunset
  sunset = new Date(b.sys.sunset * 1000);
  console.log(sunset);
  const sunsetTime = new Date(sunset); // your sunrise value

  const formattedSunset = sunsetTime.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  console.log(formattedSunset);
  document.getElementById("sunset").innerHTML = formattedSunset;

  //visibility
  visibility = b.visibility;
  document.getElementById("visibility").innerHTML =
    visibility / 1000 + " " + "km";

  //rain
  if ("rain" in b) {
    rain = b.rain["1h"];
    console.log(rain);
    document.getElementById("precipitation").innerText = rain + " mm/h";
  }
  //snow
  if ("snow" in b) {
    document.getElementById("snow-div").style.display = "flex";
    snow = b.snow["1h"];
    console.log(snow);
    document.getElementById("snow").innerText = snow + " " + "mm/h";
  } else {
    document.getElementById("snow-div").style.display = "none";
  }

  loader.style.display = "none";
  section.style.display = "flex";
  console.log(place);
}
fun();
