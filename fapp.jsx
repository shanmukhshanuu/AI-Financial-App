import React, { useState } from 'react';
import { ChevronLeft, Edit2, DollarSign, Calculator, Calendar, TrendingUp, Target, ExternalLink } from 'lucide-react';

const FinancialPlanningApp = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileNumber, setMobileNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [userInfo, setUserInfo] = useState({
    name: '',
    age: '',
    occupation: '',
    city: ''
  });
  const [financialInfo, setFinancialInfo] = useState({
    salary: '',
    fixedExpenses: '',
    targetSavings: '',
    groceries: '',
    transportation: '',
    waterBill: '',
    electricBill: '',
    gasBill: '',
    diningOut: '',
    entertainment: '',
    shopping: '',
    travel: '',
    medical: '',
    household: ''
  });

  const [dailySpending, setDailySpending] = useState({
    groceries: 0,
    transportation: 0,
    diningOut: 0,
    entertainment: 0,
    shopping: 0,
    others: 0,
    extraIncome: 0,
    loanGiven: 0,
    paybackDate: ''
  });

  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().getDate());
  const [monthlySpendingData, setMonthlySpendingData] = useState({});
  const [loanRepayments, setLoanRepayments] = useState({}); // Track expected loan repayments by date

  const handleMobileSubmit = () => {
    if (mobileNumber.length >= 10) {
      setCurrentPage(2);
    }
  };

  const handleOtpSubmit = () => {
    if (otp.length === 6) {
      setCurrentPage(3);
    }
  };

  const handleUserInfoSubmit = () => {
    if (userInfo.name && userInfo.age && userInfo.occupation && userInfo.city) {
      setCurrentPage(4);
    }
  };

  const handleFinancialInfoSubmit = () => {
    const requiredFields = ['salary', 'fixedExpenses', 'targetSavings', 'groceries', 'transportation', 'diningOut'];
    const isValid = requiredFields.every(field => financialInfo[field]);
    
    if (isValid) {
      setCurrentPage(5);
    }
  };

  const calculateTotals = () => {
    const totalIncome = parseFloat(financialInfo.salary) || 0;
    const fixedExpenses = parseFloat(financialInfo.fixedExpenses) || 0;
    const targetSavings = parseFloat(financialInfo.targetSavings) || 0;
    
    const variableExpenses = [
      'groceries', 'transportation', 'waterBill', 'electricBill', 'gasBill',
      'diningOut', 'entertainment', 'shopping', 'travel', 'medical', 'household'
    ].reduce((sum, expense) => sum + (parseFloat(financialInfo[expense]) || 0), 0);

    const availableForVariable = totalIncome - fixedExpenses - targetSavings;
    const difference = availableForVariable - variableExpenses;

    return { totalIncome, fixedExpenses, variableExpenses, targetSavings, availableForVariable, difference };
  };

  const getAIRecommendation = () => {
    const { difference, availableForVariable } = calculateTotals();
    
    if (difference >= 0) {
      return {
        status: 'success',
        message: `Great! You're on track to meet your savings goal with ₹${difference.toLocaleString()} extra buffer.`,
        suggestion: 'Consider increasing your savings target or investing the extra amount.'
      };
    } else {
      return {
        status: 'warning',
        message: `You're exceeding your budget by ₹${Math.abs(difference).toLocaleString()}. You need to reduce expenses or adjust your savings target.`,
        suggestion: 'Our AI suggests reducing discretionary spending like dining out and entertainment.'
      };
    }
  };

  const getDailySuggestions = (forDate = null) => {
    const today = new Date();
    const targetDate = forDate || today.getDate();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const daysPassed = today.getDate() - 1;
    const daysRemaining = daysInMonth - today.getDate() + 1;

    const { availableForVariable } = calculateTotals();
    
    // Calculate spent amount and extra income so far this month
    const spentSoFar = Object.values(monthlySpendingData).reduce((total, dayData) => {
      const dailyExpenses = ['groceries', 'transportation', 'diningOut', 'entertainment', 'shopping', 'others', 'loanGiven'];
      return total + dailyExpenses.reduce((dayTotal, expense) => dayTotal + (parseFloat(dayData?.[expense]) || 0), 0);
    }, 0);

    const extraIncomeTotal = Object.values(monthlySpendingData).reduce((total, dayData) => {
      return total + (parseFloat(dayData?.extraIncome) || 0);
    }, 0);

    // Adjust remaining budget based on actual spending and extra income
    const adjustedAvailable = availableForVariable + extraIncomeTotal;
    const remainingBudget = adjustedAvailable - spentSoFar;
    const daysLeft = targetDate <= today.getDate() ? daysRemaining : daysInMonth - targetDate + 1;
    const adjustedDailyBudget = Math.max(0, remainingBudget / Math.max(1, daysLeft));

    // AI-suggested daily allocations (adjusted based on remaining budget)
    const suggestions = {
      groceries: Math.round(adjustedDailyBudget * 0.3),
      transportation: Math.round(adjustedDailyBudget * 0.2),
      diningOut: Math.round(adjustedDailyBudget * 0.15),
      entertainment: Math.round(adjustedDailyBudget * 0.1),
      shopping: Math.round(adjustedDailyBudget * 0.1),
      others: Math.round(adjustedDailyBudget * 0.15)
    };

    return { suggestions, daysRemaining, dailyBudget: adjustedDailyBudget, remainingBudget };
  };

  const saveSpendingAndAdvance = () => {
    const today = new Date();
    const currentDay = selectedDate;
    
    // Save current day's spending
    const updatedData = {
      ...monthlySpendingData,
      [currentDay]: { ...dailySpending }
    };
    setMonthlySpendingData(updatedData);

    // If there's a loan given with payback date, track it
    if (dailySpending.loanGiven > 0 && dailySpending.paybackDate) {
      const paybackDay = parseInt(dailySpending.paybackDate);
      setLoanRepayments({
        ...loanRepayments,
        [paybackDay]: {
          ...loanRepayments[paybackDay],
          expectedAmount: (loanRepayments[paybackDay]?.expectedAmount || 0) + parseFloat(dailySpending.loanGiven),
          received: false
        }
      });
    }

    // Load data for next day if it exists, otherwise reset
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    if (currentDay < daysInMonth) {
      const nextDay = currentDay + 1;
      const nextDayData = updatedData[nextDay];
      
      if (nextDayData) {
        setDailySpending(nextDayData);
      } else {
        setDailySpending({
          groceries: 0,
          transportation: 0,
          diningOut: 0,
          entertainment: 0,
          shopping: 0,
          others: 0,
          extraIncome: 0,
          loanGiven: 0,
          paybackDate: ''
        });
      }
      
      setSelectedDate(nextDay);
      alert(`Spending saved! Moving to day ${nextDay} with AI-optimized budget.`);
    } else {
      alert('Month completed! Great job tracking your expenses.');
    }
  };

  // Load spending data when date changes
  React.useEffect(() => {
    const savedData = monthlySpendingData[selectedDate];
    if (savedData) {
      setDailySpending(savedData);
    } else {
      setDailySpending({
        groceries: 0,
        transportation: 0,
        diningOut: 0,
        entertainment: 0,
        shopping: 0,
        others: 0,
        extraIncome: 0,
        loanGiven: 0,
        paybackDate: ''
      });
    }
  }, [selectedDate, monthlySpendingData]);

  // Quick action links for different categories
  const getQuickActionLinks = (category) => {
    const links = {
      groceries: [
        { name: 'Blinkit', url: 'https://blinkit.com', color: 'bg-yellow-500' },
        { name: 'Zepto', url: 'https://zepto.com', color: 'bg-purple-500' },
        { name: 'BigBasket', url: 'https://bigbasket.com', color: 'bg-green-500' }
      ],
      transportation: [
        { name: 'Uber', url: 'https://uber.com', color: 'bg-black' },
        { name: 'Ola', url: 'https://olacabs.com', color: 'bg-green-600' },
        { name: 'Rapido', url: 'https://rapido.bike', color: 'bg-orange-500' }
      ],
      diningOut: [
        { name: 'Swiggy', url: 'https://swiggy.com', color: 'bg-orange-500' },
        { name: 'Zomato', url: 'https://zomato.com', color: 'bg-red-500' },
        { name: 'Dineout', url: 'https://dineout.co.in', color: 'bg-pink-500' }
      ],
      entertainment: [
        { name: 'BookMyShow', url: 'https://bookmyshow.com', color: 'bg-red-600' },
        { name: 'Netflix', url: 'https://netflix.com', color: 'bg-red-700' },
        { name: 'District', url: 'https://district.in', color: 'bg-blue-600' }
      ],
      shopping: [
        { name: 'Amazon', url: 'https://amazon.in', color: 'bg-orange-400' },
        { name: 'Flipkart', url: 'https://flipkart.com', color: 'bg-blue-500' },
        { name: 'Myntra', url: 'https://myntra.com', color: 'bg-pink-600' }
      ]
    };
    return links[category] || [];
  };

  const CompanyHeader = () => (
    <div className="text-center mb-8">
      <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center">
        <DollarSign className="w-8 h-8 text-white" />
      </div>
      <h1 className="text-2xl font-bold text-gray-800">FinanceAI</h1>
      <p className="text-gray-600 text-sm">Smart Financial Planning</p>
    </div>
  );

  // Page 1: Mobile Number Entry
  if (currentPage === 1) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <div className="max-w-md mx-auto pt-16">
          <CompanyHeader />
          
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-center mb-6">Welcome to FinanceAI</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter Mobile Number
                </label>
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="Enter your mobile number"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <button
                onClick={handleMobileSubmit}
                disabled={mobileNumber.length < 10}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                Send OTP
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Page 2: OTP Verification
  if (currentPage === 2) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <div className="max-w-md mx-auto pt-16">
          <CompanyHeader />
          
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-center mb-6">Verify Your Number</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                <span className="text-gray-700">{mobileNumber}</span>
                <button
                  onClick={() => setCurrentPage(1)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter OTP
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  maxLength="6"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-lg tracking-wider"
                />
              </div>
              
              <button
                className="w-full text-blue-600 py-2 font-medium hover:text-blue-800"
              >
                Resend OTP
              </button>
              
              <button
                onClick={handleOtpSubmit}
                disabled={otp.length !== 6}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Page 3: User Information
  if (currentPage === 3) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <div className="max-w-md mx-auto pt-8">
          <CompanyHeader />
          
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-center mb-6">Personal Information</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={userInfo.name}
                  onChange={(e) => setUserInfo({...userInfo, name: e.target.value})}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                <input
                  type="number"
                  value={userInfo.age}
                  onChange={(e) => setUserInfo({...userInfo, age: e.target.value})}
                  placeholder="Enter your age"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Occupation</label>
                <input
                  type="text"
                  value={userInfo.occupation}
                  onChange={(e) => setUserInfo({...userInfo, occupation: e.target.value})}
                  placeholder="Enter your occupation"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                <input
                  type="text"
                  value={userInfo.city}
                  onChange={(e) => setUserInfo({...userInfo, city: e.target.value})}
                  placeholder="Enter your city"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <button
                onClick={handleUserInfoSubmit}
                disabled={!userInfo.name || !userInfo.age || !userInfo.occupation || !userInfo.city}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Page 4: Financial Information with Detailed Expenses
  if (currentPage === 4) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <div className="max-w-md mx-auto pt-4">
          <CompanyHeader />
          
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-center mb-6">Financial Details</h2>
            
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {/* Basic Financial Info */}
              <div className="border-b pb-4 mb-4">
                <h3 className="font-medium text-gray-800 mb-3">Monthly Overview</h3>
                
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Salary/Profits per Month (₹)
                    </label>
                    <input
                      type="number"
                      value={financialInfo.salary}
                      onChange={(e) => setFinancialInfo({...financialInfo, salary: e.target.value})}
                      placeholder="Enter monthly income"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Fixed Expenses per Month (₹)
                    </label>
                    <input
                      type="number"
                      value={financialInfo.fixedExpenses}
                      onChange={(e) => setFinancialInfo({...financialInfo, fixedExpenses: e.target.value})}
                      placeholder="Rent, EMIs, Insurance etc."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Target Savings per Month (₹)
                    </label>
                    <input
                      type="number"
                      value={financialInfo.targetSavings}
                      onChange={(e) => setFinancialInfo({...financialInfo, targetSavings: e.target.value})}
                      placeholder="Enter target monthly savings"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Variable Expenses */}
              <div>
                <h3 className="font-medium text-gray-800 mb-3">Variable Expenses (₹/month)</h3>
                
                <div className="grid grid-cols-1 gap-3">
                  <input
                    type="number"
                    value={financialInfo.groceries}
                    onChange={(e) => setFinancialInfo({...financialInfo, groceries: e.target.value})}
                    placeholder="Groceries"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  
                  <input
                    type="number"
                    value={financialInfo.transportation}
                    onChange={(e) => setFinancialInfo({...financialInfo, transportation: e.target.value})}
                    placeholder="Transportation"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  
                  <input
                    type="number"
                    value={financialInfo.waterBill}
                    onChange={(e) => setFinancialInfo({...financialInfo, waterBill: e.target.value})}
                    placeholder="Water Bill"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  
                  <input
                    type="number"
                    value={financialInfo.electricBill}
                    onChange={(e) => setFinancialInfo({...financialInfo, electricBill: e.target.value})}
                    placeholder="Electric Bill"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  
                  <input
                    type="number"
                    value={financialInfo.gasBill}
                    onChange={(e) => setFinancialInfo({...financialInfo, gasBill: e.target.value})}
                    placeholder="Gas Bill"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  
                  <input
                    type="number"
                    value={financialInfo.diningOut}
                    onChange={(e) => setFinancialInfo({...financialInfo, diningOut: e.target.value})}
                    placeholder="Dining Out"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  
                  <input
                    type="number"
                    value={financialInfo.entertainment}
                    onChange={(e) => setFinancialInfo({...financialInfo, entertainment: e.target.value})}
                    placeholder="Entertainment"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  
                  <input
                    type="number"
                    value={financialInfo.shopping}
                    onChange={(e) => setFinancialInfo({...financialInfo, shopping: e.target.value})}
                    placeholder="Shopping"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  
                  <input
                    type="number"
                    value={financialInfo.travel}
                    onChange={(e) => setFinancialInfo({...financialInfo, travel: e.target.value})}
                    placeholder="Travel & Vacations"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  
                  <input
                    type="number"
                    value={financialInfo.medical}
                    onChange={(e) => setFinancialInfo({...financialInfo, medical: e.target.value})}
                    placeholder="Medical"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  
                  <input
                    type="number"
                    value={financialInfo.household}
                    onChange={(e) => setFinancialInfo({...financialInfo, household: e.target.value})}
                    placeholder="Household Expenses"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
            
            <button
              onClick={handleFinancialInfoSubmit}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 mt-6"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Page 5: AI Overview & Analysis
  if (currentPage === 5) {
    const totals = calculateTotals();
    const aiRecommendation = getAIRecommendation();

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <div className="max-w-md mx-auto pt-4">
          <CompanyHeader />
          
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">AI Financial Analysis</h2>
              <Calculator className="w-6 h-6 text-blue-600" />
            </div>
            
            {/* Financial Summary */}
            <div className="space-y-4 mb-6">
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-green-800">Total Income</span>
                  <span className="font-bold text-green-600">₹{totals.totalIncome.toLocaleString()}</span>
                </div>
              </div>
              
              <div className="bg-red-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-red-800">Fixed Expenses</span>
                  <span className="font-bold text-red-600">₹{totals.fixedExpenses.toLocaleString()}</span>
                </div>
              </div>
              
              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-orange-800">Variable Expenses</span>
                  <span className="font-bold text-orange-600">₹{totals.variableExpenses.toLocaleString()}</span>
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-blue-800">Target Savings</span>
                  <span className="font-bold text-blue-600">₹{totals.targetSavings.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* AI Recommendation */}
            <div className={`p-4 rounded-lg mb-6 ${aiRecommendation.status === 'success' ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
              <div className="flex items-start space-x-2">
                <TrendingUp className={`w-5 h-5 mt-0.5 ${aiRecommendation.status === 'success' ? 'text-green-600' : 'text-yellow-600'}`} />
                <div>
                  <h3 className="font-medium text-gray-800 mb-1">AI Insight</h3>
                  <p className="text-sm text-gray-700 mb-2">{aiRecommendation.message}</p>
                  <p className="text-xs text-gray-600">{aiRecommendation.suggestion}</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setCurrentPage(6)}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
            >
              Start Smart Budgeting
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Page 6: Daily Spending Tracker with Calendar
  if (currentPage === 6) {
    const { suggestions, daysRemaining, remainingBudget } = getDailySuggestions(selectedDate);
    const totals = calculateTotals();
    const today = new Date();
    const selectedDateObj = new Date(today.getFullYear(), today.getMonth(), selectedDate);
    const dateString = selectedDateObj.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric' 
    });

    if (showCalendar) {
      // Calendar View
      const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
      const monthName = today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

      return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
          <div className="max-w-md mx-auto pt-4">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <button 
                  onClick={() => setShowCalendar(false)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <h2 className="text-xl font-semibold">{monthName}</h2>
                <div></div>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-xs font-medium text-gray-600 py-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {/* Empty cells for days before month starts */}
                {Array.from({ length: firstDay }, (_, i) => (
                  <div key={`empty-${i}`} className="h-10"></div>
                ))}
                
                {/* Days of the month */}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const day = i + 1;
                  const isToday = day === today.getDate();
                  const isPast = day < today.getDate();
                  const isSelected = day === selectedDate;
                  const hasData = monthlySpendingData[day];
                  const hasLoanDue = loanRepayments[day];
                  
                  return (
                    <div
                      key={day}
                      onClick={() => {
                        setSelectedDate(day);
                        setShowCalendar(false);
                      }}
                      className={`h-10 flex items-center justify-center text-sm rounded cursor-pointer relative ${
                        isSelected
                          ? 'bg-purple-600 text-white font-bold ring-2 ring-purple-300'
                          : isToday 
                          ? 'bg-blue-600 text-white font-bold' 
                          : isPast 
                          ? hasData
                            ? 'bg-green-100 text-green-700 border border-green-300'
                            : 'bg-gray-100 text-gray-400' 
                          : 'bg-green-50 text-green-700 hover:bg-green-100'
                      }`}
                    >
                      {day}
                      {hasData && (
                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>
                      )}
                      {hasLoanDue && (
                        <div className={`absolute -bottom-1 -left-1 w-2 h-2 rounded-full ${
                          loanRepayments[day].received ? 'bg-green-400' : 'bg-orange-400'
                        }`}></div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h3 className="font-medium text-blue-800 mb-2">Legend</h3>
                <div className="text-xs space-y-1">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-600 rounded"></div>
                    <span>Today</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-purple-600 rounded"></div>
                    <span>Selected Day</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-100 border border-green-300 rounded relative">
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>
                    </div>
                    <span>Days with saved data</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-50 border border-green-200 rounded relative">
                      <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-orange-400 rounded-full"></div>
                    </div>
                    <span>Loan repayment due</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Daily Spending View
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <div className="max-w-md mx-auto pt-4">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Today's Budget</h2>
              <button 
                onClick={() => setShowCalendar(true)}
                className="text-blue-600 hover:text-blue-800"
              >
                <Calendar className="w-6 h-6" />
              </button>
            </div>

            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-lg mb-6">
              <div className="text-center">
                <h3 className="text-lg font-semibold">Day {selectedDate} - {dateString}</h3>
                <p className="text-sm opacity-90">
                  {selectedDate === today.getDate() ? 'Today' : 
                   selectedDate < today.getDate() ? 'Past Day' : 
                   `${selectedDate - today.getDate()} days ahead`}
                </p>
                <p className="text-xs opacity-75 mt-1">Remaining Budget: ₹{remainingBudget.toLocaleString()}</p>
              </div>
            </div>

            {/* AI Suggestions */}
            <div className="mb-6">
              <div className="flex items-center space-x-2 mb-4">
                <Target className="w-5 h-5 text-green-600" />
                <h3 className="font-medium text-gray-800">AI Recommended Spending</h3>
              </div>
              
              <div className="space-y-3">
                {Object.entries(suggestions).map(([category, amount]) => (
                  <div key={category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {category.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    <span className="text-sm font-bold text-green-600">₹{amount}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actual Spending Input */}
            <div className="mb-6">
              <h3 className="font-medium text-gray-800 mb-4">
                Enter {selectedDate === today.getDate() ? "Today's" : `Day ${selectedDate}`} Actual Spending
              </h3>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Groceries (Suggested: ₹{suggestions.groceries})</label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      value={dailySpending.groceries}
                      onChange={(e) => setDailySpending({...dailySpending, groceries: parseFloat(e.target.value) || 0})}
                      placeholder="Actual amount spent"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  {dailySpending.groceries > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {getQuickActionLinks('groceries').map((link) => (
                        <a
                          key={link.name}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-xs text-white ${link.color} hover:opacity-80 transition-opacity`}
                        >
                          <span>{link.name}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Transportation (Suggested: ₹{suggestions.transportation})</label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      value={dailySpending.transportation}
                      onChange={(e) => setDailySpending({...dailySpending, transportation: parseFloat(e.target.value) || 0})}
                      placeholder="Actual amount spent"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  {dailySpending.transportation > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {getQuickActionLinks('transportation').map((link) => (
                        <a
                          key={link.name}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-xs text-white ${link.color} hover:opacity-80 transition-opacity`}
                        >
                          <span>{link.name}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Dining Out (Suggested: ₹{suggestions.diningOut})</label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      value={dailySpending.diningOut}
                      onChange={(e) => setDailySpending({...dailySpending, diningOut: parseFloat(e.target.value) || 0})}
                      placeholder="Actual amount spent"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  {dailySpending.diningOut > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {getQuickActionLinks('diningOut').map((link) => (
                        <a
                          key={link.name}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-xs text-white ${link.color} hover:opacity-80 transition-opacity`}
                        >
                          <span>{link.name}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Entertainment (Suggested: ₹{suggestions.entertainment})</label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      value={dailySpending.entertainment}
                      onChange={(e) => setDailySpending({...dailySpending, entertainment: parseFloat(e.target.value) || 0})}
                      placeholder="Actual amount spent"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  {dailySpending.entertainment > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {getQuickActionLinks('entertainment').map((link) => (
                        <a
                          key={link.name}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-xs text-white ${link.color} hover:opacity-80 transition-opacity`}
                        >
                          <span>{link.name}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Shopping (Suggested: ₹{suggestions.shopping})</label>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      value={dailySpending.shopping}
                      onChange={(e) => setDailySpending({...dailySpending, shopping: parseFloat(e.target.value) || 0})}
                      placeholder="Actual amount spent"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  {dailySpending.shopping > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {getQuickActionLinks('shopping').map((link) => (
                        <a
                          key={link.name}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-xs text-white ${link.color} hover:opacity-80 transition-opacity`}
                        >
                          <span>{link.name}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-gray-600 mb-1">Others (Suggested: ₹{suggestions.others})</label>
                  <input
                    type="number"
                    value={dailySpending.others || 0}
                    onChange={(e) => setDailySpending({...dailySpending, others: parseFloat(e.target.value) || 0})}
                    placeholder="Other expenses"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* New Financial Inputs */}
                <div className="border-t pt-4 mt-4">
                  <h4 className="font-medium text-gray-800 mb-3">Additional Financial Activities</h4>
                  
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Extra Income Today (₹)</label>
                    <input
                      type="number"
                      value={dailySpending.extraIncome || 0}
                      onChange={(e) => setDailySpending({...dailySpending, extraIncome: parseFloat(e.target.value) || 0})}
                      placeholder="Bonus, freelance, etc."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div className="mt-3">
                    <label className="block text-xs text-gray-600 mb-1">Loan Given to Friend/Family (₹)</label>
                    <input
                      type="number"
                      value={dailySpending.loanGiven || 0}
                      onChange={(e) => setDailySpending({...dailySpending, loanGiven: parseFloat(e.target.value) || 0})}
                      placeholder="Amount lent out"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    />
                  </div>
                  
                  {dailySpending.loanGiven > 0 && (
                    <div className="mt-3">
                      <label className="block text-xs text-gray-600 mb-1">Expected Payback Date</label>
                      <select
                        value={dailySpending.paybackDate}
                        onChange={(e) => setDailySpending({...dailySpending, paybackDate: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select payback date</option>
                        {Array.from({ length: 31 }, (_, i) => {
                          const day = i + 1;
                          const today = new Date();
                          const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
                          if (day <= daysInMonth && day > selectedDate) {
                            return <option key={day} value={day}>{day}</option>;
                          }
                          return null;
                        })}
                      </select>
                    </div>
                  )}
                </div>

                {/* Loan Repayment Check (if applicable for this date) */}
                {loanRepayments[selectedDate] && (
                  <div className="border-t pt-4 mt-4">
                    <h4 className="font-medium text-gray-800 mb-3 text-orange-600">Loan Repayment Due Today</h4>
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <p className="text-sm text-orange-800 mb-2">
                        Expected Amount: ₹{loanRepayments[selectedDate].expectedAmount?.toLocaleString()}
                      </p>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={loanRepayments[selectedDate].received || false}
                          onChange={(e) => setLoanRepayments({
                            ...loanRepayments,
                            [selectedDate]: {
                              ...loanRepayments[selectedDate],
                              received: e.target.checked
                            }
                          })}
                          className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                        />
                        <span className="text-sm text-gray-700">Amount received</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Spending Summary */}
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Total Expenses:</span>
                  <span className="font-bold text-lg text-red-600">
                    ₹{(dailySpending.groceries + dailySpending.transportation + dailySpending.diningOut + 
                       dailySpending.entertainment + dailySpending.shopping + (dailySpending.others || 0) + 
                       (dailySpending.loanGiven || 0)).toLocaleString()}
                  </span>
                </div>
                {dailySpending.extraIncome > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Extra Income:</span>
                    <span className="font-bold text-green-600">+₹{(dailySpending.extraIncome || 0).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between items-center border-t pt-2">
                  <span className="text-xs text-gray-600">Daily Budget:</span>
                  <span className="text-sm font-medium">₹{Math.round(suggestions.groceries + suggestions.transportation + suggestions.diningOut + suggestions.entertainment + suggestions.shopping + suggestions.others)}</span>
                </div>
              </div>
            </div>

            {/* AI Adjustment Alert */}
            <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg mb-6">
              <div className="flex items-start space-x-2">
                <Target className="w-5 h-5 text-purple-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-purple-800 mb-1">Smart Adjustment</h4>
                  <p className="text-xs text-purple-700">
                    Based on your spending today, we'll automatically adjust tomorrow's budget to keep you on track for your ₹{totals.targetSavings.toLocaleString()} savings goal.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={saveSpendingAndAdvance}
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:from-green-700 hover:to-blue-700 transition-all duration-200"
            >
              {selectedDate === today.getDate() ? 'Save Today\'s Spending' : `Save Day ${selectedDate} Spending`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default FinancialPlanningApp;