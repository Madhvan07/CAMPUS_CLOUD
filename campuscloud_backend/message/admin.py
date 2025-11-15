from django.contrib import admin
from .models import Message, MessageThread

class MessageAdmin(admin.ModelAdmin):
    list_display = ('sender', 'receiver', 'subject', 'is_read', 'created_at')
    list_filter = ('is_read', 'created_at')
    search_fields = ('sender__user_profile__user__username', 'receiver__user_profile__user__username', 'subject', 'content')
    date_hierarchy = 'created_at'
    list_select_related = ('sender', 'receiver')
    readonly_fields = ('read_at',)

class MessageThreadAdmin(admin.ModelAdmin):
    list_display = ('id', 'participants_display', 'last_message', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('participants__user_profile__user__username',)
    date_hierarchy = 'created_at'
    
    def participants_display(self, obj):
        return ', '.join([p.user_profile.user.get_full_name() for p in obj.participants.all()])
    participants_display.short_description = 'Participants'

admin.site.register(Message, MessageAdmin)
admin.site.register(MessageThread, MessageThreadAdmin)
