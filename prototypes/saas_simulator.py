import streamlit as st
import pandas as pd
import numpy as np
import plotly.graph_objects as go

# --- PAGE CONFIG ---
st.set_page_config(page_title="SaaS Commander", page_icon="🚀", layout="wide")

# Custom CSS for "Crazy" Visuals
st.markdown("""
<style>
    .stApp { background-color: #0E1117; color: white; }
    .metric-card {
        background-color: #1E1E1E;
        border: 1px solid #333;
        padding: 20px;
        border-radius: 10px;
        text-align: center;
    }
    .big-number { font-size: 40px; font-weight: bold; color: #4CAF50; }
    .label { font-size: 14px; color: #888; }
</style>
""", unsafe_allow_html=True)

# --- SIDEBAR: CONTROLS ---
st.sidebar.header("🎛️ Scenario Controls")

st.sidebar.subheader("Growth Engine")
start_arr = st.sidebar.number_input("Starting ARR ($M)", 1.0, 100.0, 5.0)
growth_rate = st.sidebar.slider("Annual Growth Rate (%)", 10, 300, 100)
churn_rate = st.sidebar.slider("Annual Churn (%)", 1, 30, 10)

st.sidebar.subheader("Unit Economics")
gross_margin = st.sidebar.slider("Gross Margin (%)", 20, 95, 80)
burn_rate = st.sidebar.slider("Monthly Burn ($k)", 10, 500, 100)
cac = st.sidebar.slider("CAC ($)", 100, 5000, 500)
arpu = st.sidebar.number_input("ARPU ($)", 100, 50000, 12000)

st.sidebar.markdown("---")
st.sidebar.info("🐼 Built by Rishab Poddar")

# --- LOGIC: PROJECTION ---
years = 5
months = years * 12
dates = pd.date_range(start=pd.Timestamp.now(), periods=months, freq='M')

# Generate Monthly Data
data = []
current_arr = start_arr * 1_000_000
customers = current_arr / arpu
cash = 2_000_000 # Starting Bank Balance (Dummy)

for i in range(months):
    # Monthly Growth
    monthly_growth = (1 + growth_rate/100)**(1/12) - 1
    monthly_churn = churn_rate / 12 / 100
    
    new_cust = customers * monthly_growth
    lost_cust = customers * monthly_churn
    net_cust = new_cust - lost_cust
    customers += net_cust
    
    current_arr = customers * arpu
    monthly_rev = current_arr / 12
    cogs = monthly_rev * (1 - gross_margin/100)
    gross_profit = monthly_rev - cogs
    
    # Simple OpEx Model
    marketing_spend = new_cust * cac
    fixed_burn = burn_rate * 1000
    total_opex = marketing_spend + fixed_burn
    
    ebitda = gross_profit - total_opex
    cash += ebitda
    
    data.append([dates[i], current_arr, cash, ebitda, customers])

df = pd.DataFrame(data, columns=['Date', 'ARR', 'Cash', 'EBITDA', 'Customers'])

# --- MAIN DASHBOARD ---

# Header
col1, col2 = st.columns([3, 1])
with col1:
    st.title("🚀 SaaS Scenario Commander")
    st.caption("Interactive Financial Architecture for Founders")
with col2:
    valuation = df['ARR'].iloc[-1] * 10 # 10x Multiple
    st.metric("Proj. Valuation (Yr 5)", f"${valuation/1_000_000:.1f}M", delta="10x Multiple")

# KPI Row
k1, k2, k3, k4 = st.columns(4)
k1.metric("Exit ARR", f"${df['ARR'].iloc[-1]/1_000_000:.1f}M", f"{growth_rate}% YoY")
k2.metric("Cash Runway", f"{int(cash/1_000_000)}M", "Ending Balance")
k3.metric("LTV/CAC", f"{(arpu * gross_margin/100 / (churn_rate/100)) / cac:.1f}x", "Unit Econ")
k4.metric("Customer Base", f"{int(df['Customers'].iloc[-1])}", "Active Users")

# --- VISUALIZATIONS ---

# 1. ARR Growth Chart (Area)
st.subheader("📈 Revenue Trajectory")
fig_arr = go.Figure()
fig_arr.add_trace(go.Scatter(x=df['Date'], y=df['ARR'], fill='tozeroy', mode='lines', name='ARR', line=dict(color='#4CAF50', width=3)))
fig_arr.update_layout(paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', font=dict(color='white'), height=350)
st.plotly_chart(fig_arr, use_container_width=True)

# 2. Burn vs Cash (Bar + Line)
col_left, col_right = st.columns(2)

with col_left:
    st.subheader("🔥 Cash vs. Burn")
    fig_cash = go.Figure()
    fig_cash.add_trace(go.Bar(x=df['Date'], y=df['EBITDA'], name='Monthly Burn/Profit', marker_color=df['EBITDA'].apply(lambda x: '#FF5252' if x<0 else '#4CAF50')))
    fig_cash.add_trace(go.Scatter(x=df['Date'], y=df['Cash'], name='Bank Balance', yaxis='y2', line=dict(color='#2196F3', dash='dot')))
    
    fig_cash.update_layout(
        paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', font=dict(color='white'),
        yaxis2=dict(overlaying='y', side='right'), showlegend=False, height=300
    )
    st.plotly_chart(fig_cash, use_container_width=True)

with col_right:
    st.subheader("💀 The Death Zone (Runway)")
    if (df['Cash'] < 0).any():
        death_date = df[df['Cash'] < 0]['Date'].iloc[0]
        st.error(f"⚠️ You run out of cash in {death_date.strftime('%B %Y')}")
        st.write("Suggestion: Lower Burn Rate or Raise Capital.")
    else:
        st.success("✅ You are Default Alive. You never run out of cash.")
        st.balloons()

# --- PITCH DECK MODE ---
with st.expander("📂 GENERATE PITCH DECK ASSETS"):
    st.write("Copy-paste these bullets for your slide:")
    st.code(f"""
    INVESTMENT HIGHLIGHTS:
    • Scalable Growth: Path to ${df['ARR'].iloc[-1]/1_000_000:.1f}M ARR in 5 years.
    • Efficient Engine: LTV/CAC ratio of {(arpu * gross_margin/100 / (churn_rate/100)) / cac:.1f}x demonstrates strong unit economics.
    • Capital Efficiency: Reaching profitability with current runway.
    • Market Validation: {int(df['Customers'].iloc[-1])} active enterprise customers projected.
    """)
