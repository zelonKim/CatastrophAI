export const formatTime = (dateString: string | Date): string => {
  const date = new Date(dateString);
  const now = new Date();

  if (isNaN(date.getTime())) return "";

  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isToday) {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";

    hours = hours % 12;
    hours = hours ? hours : 12; // 0시는 12로 표시

    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;

    return `${ampm} ${hours}:${formattedMinutes}`;
  } else {
    const day = date.getDate();
    const month = date.toLocaleString("en-US", { month: "short" });

    return `${day} ${month}`;
  }
};
