from django.urls import path
from .views import (
    LeaveRequestListView, LeaveRequestDetailView, LeaveRequestApprovalView,
    LeaveBalanceView, LeaveAnalyticsView, PendingLeaveRequestsView
)

urlpatterns = [
    path('', LeaveRequestListView.as_view(), name='leave_request_list'),
    path('<int:pk>/', LeaveRequestDetailView.as_view(), name='leave_request_detail'),
    path('<int:pk>/approve/', LeaveRequestApprovalView.as_view(), name='leave_request_approval'),
    path('balance/', LeaveBalanceView.as_view(), name='leave_balance'),
    path('analytics/', LeaveAnalyticsView.as_view(), name='leave_analytics'),
    path('pending/', PendingLeaveRequestsView.as_view(), name='pending_leave_requests'),
]
