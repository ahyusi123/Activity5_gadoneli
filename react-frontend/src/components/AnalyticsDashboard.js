import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import './AnalyticsDashboard.css';

const money = (v) => `₱${Number(v || 0).toLocaleString('en-PH', {minimumFractionDigits:2, maximumFractionDigits:2})}`;
const labels = {
  name_and_price: '01 · Product Name and Price',
  products_with_category: '02 · Products with Category',
  products_ordered_by_price: '03 · Products Ordered by Price',
  first_five_products: '04 · First Five Products',
  price_greater_than_or_equal: '05 · Products with Price ≥ 3',
  electronics: '06 · Electronics Products',
  total_price: '07 · Total Product Price',
  average_price: '08 · Average Product Price',
  highest_price: '09 · Highest Product Price',
  lowest_price: '10 · Lowest Product Price',
  total_price_per_category: '11 · Total Price per Category',
  average_price_per_category: '12 · Average Price per Category',
  lowest_price_per_category: '13 · Lowest Price per Category',
  average_price_sorted: '14 · Average Price Sorted Ascending',
  electronics_and_books: '15 · Electronics and Books Comparison'
};

function ChartBars({rows, valueKey}) {
  if (!rows?.length) return <p className="analytics-empty">No records found for this query.</p>;
  const max = Math.max(1, ...rows.map(r => Number(r[valueKey] || 0)));
  return <div className="query-bars">{rows.map((r,i)=><div className="query-bar-row" key={`${r.name}-${i}`}><span title={r.name}>{r.name}</span><div><i style={{width:`${Number(r[valueKey] || 0)/max*100}%`}}/></div><b>{money(r[valueKey])}</b></div>)}</div>;
}

function DataTable({rows}) {
  if (!Array.isArray(rows) || !rows.length) return <p className="analytics-empty">No records found for this query.</p>;
  const columns = [...new Set(rows.flatMap(row => Object.keys(row)))];
  const pretty = (key) => key.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
  const cell = (value,key) => {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'object') return value.name || JSON.stringify(value);
    if (key.toLowerCase().includes('price') || ['total_price','avg_price','min_price'].includes(key)) return money(value);
    return String(value);
  };
  return <div className="query-table-wrap"><table className="query-table"><thead><tr>{columns.map(c=><th key={c}>{pretty(c)}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={row.id || i}>{columns.map(c=><td key={c}>{cell(row[c],c)}</td>)}</tr>)}</tbody></table></div>;
}

export default function AnalyticsDashboard() {
  const [queries,setQueries] = useState(null);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [search,setSearch] = useState('');
  useEffect(() => {
    let active = true;
    api.get('/v1/products/queries')
      .then(({data}) => {
        if (!active) return;
        const payload = data?.data || data;
        setQueries(payload?.queries || null);
      })
      .catch(() => active && setError('Unable to load the 15 analytics queries. Make sure Laravel is running and MySQL contains product/category records.'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  if (loading) return <section className="analytics-page"><p className="analytics-loading">Loading the 15 database analytics…</p></section>;
  if (error) return <section className="analytics-page"><div className="analytics-error">{error}</div></section>;
  if (!queries) return <section className="analytics-page"><div className="analytics-error">The API response did not contain query results. Check the Laravel response format.</div></section>;

  const scalarKeys = ['total_price','average_price','highest_price','lowest_price'];
  const cards = [
    ['Total Product Price',queries.total_price],
    ['Average Product Price',queries.average_price],
    ['Highest Product Price',queries.highest_price],
    ['Lowest Product Price',queries.lowest_price]
  ];
  const queryKeys = Object.keys(labels);
  const filtered = queryKeys.filter(key => labels[key].toLowerCase().includes(search.toLowerCase()));
  const tables = new Set(['name_and_price','products_with_category','products_ordered_by_price','first_five_products','price_greater_than_or_equal','electronics','total_price_per_category','average_price_per_category','lowest_price_per_category','average_price_sorted','electronics_and_books']);

  return <section className="analytics-page">
    <div className="analytics-page-heading">
      <div><span className="analytics-eyebrow">ACTIVITY 5 · DATABASE ANALYTICS</span><h1>Dashboard Analytics</h1><p>All 15 product queries with live values from your Laravel and MySQL database.</p></div>
      <span className="query-count">15 Queries</span>
    </div>
    <div className="analytics-kpis">{cards.map(([label,value])=><article key={label}><span>{label}</span><strong>{money(value)}</strong></article>)}</div>
    <div className="analytics-chart-grid">
      <article className="analytics-card"><h3>11. Total Price per Category</h3><p>Sum of product prices grouped by category</p><ChartBars rows={queries.total_price_per_category} valueKey="total_price"/></article>
      <article className="analytics-card"><h3>12. Average Price per Category</h3><p>Average product price grouped by category</p><ChartBars rows={queries.average_price_per_category} valueKey="avg_price"/></article>
      <article className="analytics-card"><h3>13. Lowest Price per Category</h3><p>Minimum product price grouped by category</p><ChartBars rows={queries.lowest_price_per_category} valueKey="min_price"/></article>
      <article className="analytics-card"><h3>14. Average Price Sorted Ascending</h3><p>Category averages from lowest to highest</p><ChartBars rows={queries.average_price_sorted} valueKey="avg_price"/></article>
    </div>
    <div className="query-list-heading"><div><h2>All 15 Query Results</h2><p>Each section below shows the actual result returned by its database query.</p></div><input aria-label="Search query results" placeholder="Search query…" value={search} onChange={e=>setSearch(e.target.value)}/></div>
    <div className="query-result-panels">{filtered.map(key=><article className="query-result-panel" key={key}><div className="query-result-title"><h3>{labels[key]}</h3><span>{Array.isArray(queries[key]) ? `${queries[key].length} records` : 'Calculated value'}</span></div>{scalarKeys.includes(key) ? <strong className="query-scalar">{money(queries[key])}</strong> : <DataTable rows={queries[key]}/>}</article>)}</div>
  </section>;
}
