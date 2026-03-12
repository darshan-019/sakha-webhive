document.addEventListener('DOMContentLoaded', async function() {
    // Available coupons
    const availableCoupons = [
        { code: 'FIRST50', discount: 50, type: 'percentage', description: '50% off first session' },
        { code: 'WELLNESS20', discount: 20, type: 'percentage', description: '20% off any session' },
        { code: 'SAVE200', discount: 200, type: 'flat', description: '₹200 off' },
        { code: 'MENTAL100', discount: 100, type: 'flat', description: '₹100 off' }
    ];

    // Counsellors data
    let counsellors = [];

    async function fetchCounsellors() {
        const sessionStr = localStorage.getItem('sakha_user_session');
        if (!sessionStr) return;
        const session = JSON.parse(sessionStr);

        try {
            const res = await fetch(`${SAKHA_CONFIG.apiBase}/auth/counselors`, {
                headers: { 'Authorization': `Bearer ${session.token}` }
            });
            const data = await res.json();
            if (res.ok) {
                counsellors = data.map(c => ({
                    id: c.id,
                    name: c.name || c.username,
                    specialty: c.specialisation || 'General Counselling',
                    bio: c.bio || 'Verified professional counsellor at Sakha.',
                    rating: 4.8 + (Math.random() * 0.2), // Random realistic rating
                    reviews: Math.floor(Math.random() * 50) + 10,
                    slots: Math.floor(Math.random() * 5) + 1,
                    icon: 'bi-person-badge-fill',
                    personal: {
                        experience: c.experience || 'Verified',
                        languages: c.languages || 'English',
                        location: 'Online',
                        gender: c.gender || 'Not specified'
                    },
                    certifications: c.certifications || ['Verified by Sakha'],
                    pricing: `₹${c.hourlyRate || 500} / session`,
                    priceAmount: parseInt(c.hourlyRate || 500),
                    availabilityDetail: c.availabilityDays || 'Mon-Fri'
                }));
                renderCounsellors();
                const counsellorCountText = document.getElementById('counsellorCountText');
                if (counsellorCountText) {
                    counsellorCountText.textContent = `real-time booking · ${counsellors.length} counsellors available`;
                }
            }
        } catch (e) {
            console.error('Error fetching counsellors:', e);
        }
    }

    // Bookings state
    let bookings = [];
    let selectedCounsellor = null;
    let selectedDate = null;
    let selectedTime = null;
    let selectedType = 'chat'; // Default to chat
    let appliedCoupon = null;

    // Available time slots
    const timeSlots = [
        '9:00 AM', '10:00 AM', '11:00 AM', 
        '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'
    ];

    // Generate next 7 days
    function getNextDays() {
        const days = [];
        const today = new Date();
        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            days.push({
                date: date.toISOString().split('T')[0],
                day: date.getDate(),
                month: date.toLocaleString('default', { month: 'short' }),
                weekday: date.toLocaleString('default', { weekday: 'short' })
            });
        }
        return days;
    }

    const nextDays = getNextDays();

    // Color classes for cards
    const colorClasses = ['blue', 'purple', 'pink', 'green', 'yellow', 'indigo', 'cyan'];

    // Render counsellors (compact cards)
    function renderCounsellors() {
        const grid = document.getElementById('counsellorsGrid');
        if (!grid) return;
        grid.innerHTML = counsellors.map((c, index) => {
            const colorClass = colorClasses[index % colorClasses.length];
            return `
                <div class="counsellor-card ${colorClass}-card" data-id="${c.id}">
                    <span class="counsellor-badge"><i class="bi bi-patch-check-fill"></i> verified</span>
                    
                    <div class="counsellor-avatar">
                        <i class="bi ${c.icon}"></i>
                    </div>
                    
                    <div class="counsellor-name">${c.name}</div>
                    <div class="counsellor-specialty">${c.specialty}</div>
                    
                    <div class="counsellor-rating">
                        <span class="rating-stars">${getStars(c.rating)}</span>
                        <span class="rating-count">(${c.reviews} reviews)</span>
                    </div>
                    
                    <button class="view-more-btn" onclick="openCounsellorProfile('${c.id}')">
                        <span>view more</span>
                        <i class="bi bi-arrow-right-circle"></i>
                    </button>
                    
                    <button class="book-btn" onclick="openBookingModal('${c.id}')">
                        book session
                    </button>
                </div>
            `;
        }).join('');
    }

    // Helper: Rating stars
    function getStars(rating) {
        const full = Math.floor(rating);
        const half = rating % 1 >= 0.5 ? 1 : 0;
        const empty = 5 - full - half;
        return '<i class="bi bi-star-fill"></i>'.repeat(full) + 
               (half ? '<i class="bi bi-star-half"></i>' : '') + 
               '<i class="bi bi-star"></i>'.repeat(empty);
    }

    // Profile Modal
    window.openCounsellorProfile = function(id) {
        const c = counsellors.find(c => c.id == id);
        if (!c) return;
        
        selectedCounsellor = c;
        const modal = document.getElementById('profileModal');
        const body = document.getElementById('profileModalBody');
        
        body.innerHTML = `
            <div class="profile-header">
                <div class="profile-avatar"><i class="bi ${c.icon}"></i></div>
                <div class="profile-meta">
                    <h3>${c.name}</h3>
                    <p class="specialty">${c.specialty}</p>
                    <div class="rating-box">
                        <span class="stars">${getStars(c.rating)}</span>
                        <span class="reviews">${c.reviews} reviews</span>
                    </div>
                </div>
            </div>
            
            <div class="profile-grid">
                <div class="profile-section">
                    <h4><i class="bi bi-person-lines-fill"></i> about</h4>
                    <p class="bio">${c.bio}</p>
                    
                    <div class="personal-info">
                        <div class="info-item"><i class="bi bi-briefcase"></i> <span>${c.personal.experience}</span></div>
                        <div class="info-item"><i class="bi bi-translate"></i> <span>${c.personal.languages}</span></div>
                        <div class="info-item"><i class="bi bi-geo-alt"></i> <span>${c.personal.location}</span></div>
                        <div class="info-item"><i class="bi bi-gender-ambiguous"></i> <span>${c.personal.gender}</span></div>
                    </div>
                </div>
                
                <div class="profile-section">
                    <h4><i class="bi bi-award"></i> certifications</h4>
                    <ul class="cert-list">
                        ${c.certifications.map(cert => `<li>${cert}</li>`).join('')}
                    </ul>
                    
                    <div class="pricing-card">
                        <div class="price">${c.pricing}</div>
                        <div class="availability">${c.availabilityDetail}</div>
                    </div>
                </div>
            </div>
            
            <button class="modal-book-btn" onclick="openBookingModal('${c.id}')">book session now</button>
        `;
        
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    // Booking Modal
    window.openBookingModal = function(id) {
        const c = counsellors.find(c => c.id == id);
        if (!c) return;
        
        selectedCounsellor = c;
        selectedDate = null;
        selectedTime = null;
        selectedType = 'chat';
        appliedCoupon = null;
        
        document.getElementById('profileModal')?.classList.remove('active');
        const modal = document.getElementById('bookingModal');
        const body = document.getElementById('modalBody');
        
        body.innerHTML = `
            <div class="counsellor-detail">
                <div class="detail-avatar"><i class="bi ${c.icon}"></i></div>
                <div class="detail-info">
                    <h4>${c.name}</h4>
                    <p>${c.specialty}</p>
                </div>
            </div>

            <div class="session-type-selector">
                <label>session type</label>
                <div class="type-options">
                    <div class="type-option selected" onclick="selectType(this, 'chat')">
                        <i class="bi bi-chat-dots-fill"></i>
                        <span>Chat Session</span>
                    </div>
                    <div class="type-option" onclick="selectType(this, 'video')">
                        <i class="bi bi-camera-video-fill"></i>
                        <span>Video Call</span>
                    </div>
                </div>
            </div>
            
            <div class="date-selector">
                <label>select date</label>
                <div class="date-options">
                    ${nextDays.map(d => `
                        <div class="date-option" onclick="selectDate(this, '${d.date}')">
                            <div class="weekday">${d.weekday}</div>
                            <div class="day">${d.day}</div>
                            <div class="month">${d.month}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="time-selector">
                <label>select time</label>
                <div class="time-options">
                    ${timeSlots.map(t => `
                        <div class="time-option" onclick="selectTime(this, '${t}')">${t}</div>
                    `).join('')}
                </div>
            </div>

            <div class="coupon-section">
                <label>Apply Coupon</label>
                <div class="coupon-input-wrapper">
                    <input type="text" id="couponInput" class="coupon-input" placeholder="Enter coupon code">
                    <button onclick="applyCoupon()" class="apply-coupon-btn">Apply</button>
                </div>
                <div id="couponMessage" class="coupon-message"></div>
                <div id="couponApplied" class="coupon-applied">
                    <i class="bi bi-tags-fill"></i>
                    <span id="appliedCouponInfo"></span>
                    <button onclick="removeCoupon()" class="remove-coupon-btn">×</button>
                </div>
            </div>
            
            <div class="booking-footer">
                <div class="price-breakdown">
                    <div id="originalPrice">₹${c.priceAmount} / session</div>
                    <div id="discountAmount" style="display:none; color:var(--green); font-size:12px;"></div>
                    <div id="finalPrice" style="font-weight:800; color:var(--coral);">Total: ₹${c.priceAmount}</div>
                </div>
                <button class="confirm-btn" onclick="confirmBooking()">confirm & book</button>
            </div>
        `;
        
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    window.selectType = function(el, type) {
        document.querySelectorAll('.type-option').forEach(opt => opt.classList.remove('selected'));
        el.classList.add('selected');
        selectedType = type;
    };

    // Coupons logic
    window.applyCoupon = function() {
        const input = document.getElementById('couponInput');
        const code = input.value.trim().toUpperCase();
        const msg = document.getElementById('couponMessage');
        const applied = document.getElementById('couponApplied');
        const inputWrapper = document.querySelector('.coupon-input-wrapper');
        
        if (!code) return;

        const coupon = availableCoupons.find(c => c.code === code);
        
        if (coupon) {
            appliedCoupon = coupon;
            inputWrapper.style.display = 'none';
            msg.style.display = 'none';
            applied.style.display = 'flex';
            document.getElementById('appliedCouponInfo').textContent = `${coupon.code} (-${coupon.type === 'percentage' ? coupon.discount + '%' : '₹' + coupon.discount})`;
            updatePrice();
        } else {
            msg.textContent = 'Invalid coupon code';
            msg.style.color = 'var(--coral)';
            msg.style.display = 'block';
        }
    };

    window.removeCoupon = function() {
        appliedCoupon = null;
        document.querySelector('.coupon-input-wrapper').style.display = 'flex';
        document.getElementById('couponApplied').style.display = 'none';
        document.getElementById('couponInput').value = '';
        updatePrice();
    };

    function updatePrice() {
        if (!selectedCounsellor) return;
        
        const original = selectedCounsellor.priceAmount;
        let final = original;
        let discount = 0;

        if (appliedCoupon) {
            if (appliedCoupon.type === 'percentage') {
                discount = Math.floor(original * (appliedCoupon.discount / 100));
            } else {
                discount = appliedCoupon.discount;
            }
            final = Math.max(0, original - discount);
            
            document.getElementById('discountAmount').textContent = `-₹${discount} discount applied`;
            document.getElementById('discountAmount').style.display = 'block';
        } else {
            document.getElementById('discountAmount').style.display = 'none';
        }

        document.getElementById('finalPrice').textContent = `Total: ₹${final}`;
    }

    // Select date/time
    window.selectDate = function(el, date) {
        document.querySelectorAll('.date-option').forEach(opt => opt.classList.remove('selected'));
        el.classList.add('selected');
        selectedDate = date;
    };
    
    window.selectTime = function(el, time) {
        document.querySelectorAll('.time-option').forEach(opt => opt.classList.remove('selected'));
        el.classList.add('selected');
        selectedTime = time;
    };

    // Confirm Booking
    window.confirmBooking = async function() {
        if (!selectedDate || !selectedTime) {
            alert('Please select a date and time.');
            return;
        }
        
        const sessionStr = localStorage.getItem('sakha_user_session');
        if (!sessionStr) return;
        const session = JSON.parse(sessionStr);

        const finalPrice = appliedCoupon ? Math.max(0, selectedCounsellor.priceAmount - (appliedCoupon.type === 'percentage' ? Math.floor(selectedCounsellor.priceAmount * (appliedCoupon.discount / 100)) : appliedCoupon.discount)) : selectedCounsellor.priceAmount;

        const bookingData = {
            counselorId: selectedCounsellor.id,
            type: selectedType,
            date: selectedDate,
            time: selectedTime,
            price: finalPrice
        };

        try {
            const res = await fetch(`${SAKHA_CONFIG.apiBase}/bookings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.token}`
                },
                body: JSON.stringify(bookingData)
            });

            if (res.ok) {
                document.getElementById('bookingModal')?.classList.remove('active');
                document.body.style.overflow = '';
                showToast('Booking confirmed! 🎉');
                fetchUserBookings();
            } else {
                const err = await res.json();
                alert(`Error: ${err.error || 'Failed to book session'}`);
            }
        } catch (e) {
            console.error('Booking error:', e);
            alert('Server error. Please try again.');
        }
    };

    // Render My Bookings
    async function fetchUserBookings() {
        const sessionStr = localStorage.getItem('sakha_user_session');
        if (!sessionStr) return;
        const session = JSON.parse(sessionStr);

        try {
            const res = await fetch(`${SAKHA_CONFIG.apiBase}/bookings/user`, {
                headers: { 'Authorization': `Bearer ${session.token}` }
            });
            const data = await res.json();
            if (res.ok) {
                bookings = data;
                renderBookings();
            }
        } catch (e) {
            console.error('Error fetching bookings:', e);
        }
    }

    function renderBookings() {
        const list = document.getElementById('bookingsList');
        const count = document.getElementById('bookingCount');
        const total = document.getElementById('totalBookings');
        
        if (count) count.textContent = `${bookings.length} bookings`;
        if (total) total.textContent = `${bookings.filter(b => b.status === 'upcoming').length} active bookings`;
        
        if (!list) return;
        if (bookings.length === 0) {
            list.innerHTML = `
                <div class="empty-state">
                    <i class="bi bi-calendar-x"></i>
                    <p>no sessions booked yet</p>
                </div>
            `;
            return;
        }
        
        list.innerHTML = bookings.map(b => `
            <div class="booking-card">
                <div class="booking-date">
                    <span class="day">${new Date(b.date).getDate()}</span>
                    <span class="month">${new Date(b.date).toLocaleString('default', { month: 'short' })}</span>
                </div>
                <div class="booking-details">
                    <h4>session with ${b.counselorId.name}</h4>
                    <p><i class="bi bi-clock"></i> ${b.time} · 50 min · <strong style="color:var(--coral)">${b.type.toUpperCase()}</strong></p>
                </div>
                <div class="booking-status ${b.status}">${b.status}</div>
            </div>
        `).join('');
    }

    // Modal Close
    document.getElementById('closeModal')?.addEventListener('click', () => {
        document.getElementById('bookingModal')?.classList.remove('active');
        document.body.style.overflow = '';
    });
    
    document.getElementById('closeProfileModal')?.addEventListener('click', () => {
        document.getElementById('profileModal')?.classList.remove('active');
        document.body.style.overflow = '';
    });

    document.getElementById('bookingModal')?.addEventListener('click', (e) => {
        if (e.target.id === 'bookingModal') {
            e.currentTarget.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    document.getElementById('profileModal')?.addEventListener('click', (e) => {
        if (e.target.id === 'profileModal') {
            e.currentTarget.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // Toast helper
    function showToast(msg) {
        const toast = document.getElementById('toast');
        const text = document.getElementById('toastMessage');
        if (!toast || !text) return;
        text.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    // Initial load
    await fetchCounsellors();
    await fetchUserBookings();
});
