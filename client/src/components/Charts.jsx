import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import api from '../api/client';

function BarChart({ data, labelKey, valueKey, title }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!data?.length || !ref.current) return;
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();

    const width = 500;
    const height = 280;
    const margin = { top: 30, right: 20, bottom: 60, left: 50 };

    const g = svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3
      .scaleBand()
      .domain(data.map((d) => d[labelKey]))
      .range([0, width - margin.left - margin.right])
      .padding(0.2);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d[valueKey]) || 1])
      .nice()
      .range([height - margin.top - margin.bottom, 0]);

    g.selectAll('rect')
      .data(data)
      .join('rect')
      .attr('x', (d) => x(d[labelKey]))
      .attr('y', (d) => y(d[valueKey]))
      .attr('width', x.bandwidth())
      .attr('height', (d) => height - margin.top - margin.bottom - y(d[valueKey]))
      .attr('fill', '#4f46e5')
      .attr('rx', 4);

    g.append('g')
      .attr('transform', `translate(0,${height - margin.top - margin.bottom})`)
      .call(d3.axisBottom(x))
      .selectAll('text')
      .attr('transform', 'rotate(-25)')
      .style('text-anchor', 'end');

    g.append('g').call(d3.axisLeft(y));
  }, [data, labelKey, valueKey]);

  return (
    <div className="chart-container">
      <h3>{title}</h3>
      <svg ref={ref} width="100%" height={280} />
    </div>
  );
}

function LineChart({ data, labelKey, valueKey, title }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!data?.length || !ref.current) return;
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();

    const width = 500;
    const height = 280;
    const margin = { top: 30, right: 20, bottom: 50, left: 50 };

    const g = svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3
      .scalePoint()
      .domain(data.map((d) => d[labelKey]))
      .range([0, width - margin.left - margin.right]);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d[valueKey]) || 1])
      .nice()
      .range([height - margin.top - margin.bottom, 0]);

    const line = d3
      .line()
      .x((d) => x(d[labelKey]))
      .y((d) => y(d[valueKey]));

    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#16a34a')
      .attr('stroke-width', 2)
      .attr('d', line);

    g.selectAll('circle')
      .data(data)
      .join('circle')
      .attr('cx', (d) => x(d[labelKey]))
      .attr('cy', (d) => y(d[valueKey]))
      .attr('r', 4)
      .attr('fill', '#16a34a');

    g.append('g')
      .attr('transform', `translate(0,${height - margin.top - margin.bottom})`)
      .call(d3.axisBottom(x));

    g.append('g').call(d3.axisLeft(y));
  }, [data, labelKey, valueKey]);

  return (
    <div className="chart-container">
      <h3>{title}</h3>
      <svg ref={ref} width="100%" height={280} />
    </div>
  );
}

export default function Charts() {
  const [groupData, setGroupData] = useState([]);
  const [monthData, setMonthData] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/stats/posts-per-group'),
      api.get('/stats/posts-per-month'),
    ])
      .then(([g, m]) => {
        setGroupData(g.data.map((d) => ({ name: d.name, count: d.count })));
        setMonthData(m.data.map((d) => ({ label: d.label, count: d.count })));
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error-msg">{error}</p>;

  return (
    <div>
      <BarChart
        data={groupData}
        labelKey="name"
        valueKey="count"
        title="מספר פוסטים לפי קבוצה"
      />
      <LineChart
        data={monthData}
        labelKey="label"
        valueKey="count"
        title="פוסטים לפי חודש"
      />
    </div>
  );
}
