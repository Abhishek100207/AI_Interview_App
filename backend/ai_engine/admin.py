from django.contrib import admin
from ai_engine.models import (
    User, AdminProfile, RecruiterProfile, CandidateProfile, 
    AdminProxy, RecruiterProxy, CandidateProxy, 
    Job, Interview, Response, AnomalyLog, 
    CandidateReview, Report, Notification
)

# Register models
admin.site.register(User)
admin.site.register(AdminProfile)
admin.site.register(RecruiterProfile)
admin.site.register(CandidateProfile)
class AdminProxyAdmin(admin.ModelAdmin):
    def get_queryset(self, request):
        return super().get_queryset(request).filter(role='admin')

class RecruiterProxyAdmin(admin.ModelAdmin):
    def get_queryset(self, request):
        return super().get_queryset(request).filter(role='recruiter')

class CandidateProxyAdmin(admin.ModelAdmin):
    def get_queryset(self, request):
        return super().get_queryset(request).filter(role='candidate')

admin.site.register(AdminProxy, AdminProxyAdmin)
admin.site.register(RecruiterProxy, RecruiterProxyAdmin)
admin.site.register(CandidateProxy, CandidateProxyAdmin)
admin.site.register(Job)
admin.site.register(Interview)
admin.site.register(Response)
admin.site.register(AnomalyLog)
admin.site.register(CandidateReview)
admin.site.register(Report)
admin.site.register(Notification)
