export default function WelcomeVideo() {
  return (
    <section className="card">
      <h2>ברוכים הבאים</h2>
      <p style={{ marginBottom: '0.75rem' }}>סרטון הדרכה קצר לרשת החברתית:</p>
      <video
        width="100%"
        maxWidth="560"
        controls
        style={{ borderRadius: '12px', maxWidth: '100%' }}
        poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='560' height='315'%3E%3Crect fill='%234f46e5' width='560' height='315'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-size='24' font-family='Arial'%3Eרשת חברתית%3C/text%3E%3C/svg%3E"
      >
        <source
          src="https://www.w3schools.com/html/mov_bbb.mp4"
          type="video/mp4"
        />
        הדפדפן שלך לא תומך בוידאו.
      </video>
    </section>
  );
}
