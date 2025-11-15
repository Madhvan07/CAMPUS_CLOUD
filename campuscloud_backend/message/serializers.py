from rest_framework import serializers
from .models import Message, MessageThread
from accounts.serializers import UserProfileSerializer

class MessageSerializer(serializers.ModelSerializer):
    sender = UserProfileSerializer(read_only=True)
    receiver = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = Message
        fields = ['id', 'sender', 'receiver', 'subject', 'content', 'is_read', 'read_at', 'created_at']

class MessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ['receiver', 'subject', 'content']

class MessageThreadSerializer(serializers.ModelSerializer):
    participants = UserProfileSerializer(many=True, read_only=True)
    last_message = MessageSerializer(read_only=True)
    unread_count = serializers.SerializerMethodField()
    
    class Meta:
        model = MessageThread
        fields = ['id', 'participants', 'last_message', 'unread_count', 'created_at', 'updated_at']
    
    def get_unread_count(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            try:
                user_profile = request.user.profile
                return obj.get_unread_count(user_profile)
            except:
                return 0
        return 0

class MessageInboxSerializer(serializers.Serializer):
    threads = MessageThreadSerializer(many=True)
    unread_total = serializers.IntegerField()
    recent_messages = MessageSerializer(many=True)
