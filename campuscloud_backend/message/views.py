from django.shortcuts import render
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count, Q
from django.utils import timezone
from .models import Message, MessageThread
from .serializers import (
    MessageSerializer, MessageCreateSerializer, MessageThreadSerializer,
    MessageInboxSerializer
)
from accounts.models import UserProfile

class MessageListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = MessageSerializer
    
    def get_queryset(self):
        user = self.request.user
        profile = user.profile
        
        return Message.objects.filter(
            Q(sender=profile) | Q(receiver=profile)
        ).select_related(
            'sender', 'sender__user', 'sender__student_profile', 'sender__teacher_profile',
            'receiver', 'receiver__user', 'receiver__student_profile', 'receiver__teacher_profile'
        ).order_by('-created_at')

class MessageDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = MessageSerializer
    queryset = Message.objects.all()
    
    def retrieve(self, request, *args, **kwargs):
        message = self.get_object()
        # Mark message as read if receiver is viewing
        if message.receiver == request.user.profile and not message.is_read:
            message.mark_as_read()
        return super().retrieve(request, *args, **kwargs)

class MessageCreateView(generics.CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = MessageCreateSerializer
    
    def perform_create(self, serializer):
        serializer.save(sender=self.request.user.profile)

class MessageThreadListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = MessageThreadSerializer
    
    def get_queryset(self):
        user = self.request.user
        profile = user.profile
        
        return MessageThread.objects.filter(participants=profile)

class MessageInboxView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        profile = user.profile
        
        # Get threads
        threads = MessageThread.objects.filter(participants=profile)
        
        # Get recent messages
        recent_messages = Message.objects.filter(
            Q(sender=profile) | Q(receiver=profile)
        ).order_by('-created_at')[:10]
        
        # Get unread count
        unread_total = Message.objects.filter(
            receiver=profile,
            is_read=False
        ).count()
        
        inbox_data = {
            'threads': threads,
            'recent_messages': recent_messages,
            'unread_total': unread_total,
        }
        
        serializer = MessageInboxSerializer(inbox_data, context={'request': request})
        return Response(serializer.data)

class SendMessageView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        receiver_id = request.data.get('receiver_id')
        subject = request.data.get('subject', '')
        content = request.data.get('content')
        
        if not content:
            return Response(
                {'error': 'Message content is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            receiver = UserProfile.objects.get(id=receiver_id)
            
            # Create message
            message = Message.objects.create(
                sender=request.user.profile,
                receiver=receiver,
                subject=subject,
                content=content
            )
            
            # Try to find or create a thread between these two users
            sender = request.user.profile
            participants = [sender, receiver]
            
            # Look for existing thread with exactly these participants
            existing_thread = None
            for thread in MessageThread.objects.filter(participants=sender):
                if set(thread.participants.all()) == set(participants):
                    existing_thread = thread
                    break
            
            if existing_thread:
                # Update existing thread
                existing_thread.last_message = message
                existing_thread.save()
            else:
                # Create new thread
                thread = MessageThread.objects.create(last_message=message)
                thread.participants.set(participants)
            
            serializer = MessageSerializer(message)
            return Response(serializer.data)
            
        except UserProfile.DoesNotExist:
            return Response(
                {'error': 'Receiver not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )

class MarkMessageReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, pk):
        try:
            message = Message.objects.get(id=pk, receiver=request.user.profile)
            message.mark_as_read()
            serializer = MessageSerializer(message)
            return Response(serializer.data)
        except Message.DoesNotExist:
            return Response(
                {'error': 'Message not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )

class StudentMessagesView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        try:
            profile = request.user.profile
            if profile.role != 'student':
                return Response({'error': 'Only students can access this endpoint'}, status=400)
            
            # Get messages where student is sender or receiver
            messages = Message.objects.filter(
                Q(sender=profile) | Q(receiver=profile)
            ).select_related(
                'sender', 'sender__user', 'sender__student_profile', 'sender__teacher_profile',
                'receiver', 'receiver__user', 'receiver__student_profile', 'receiver__teacher_profile'
            ).order_by('-created_at')
            
            serializer = MessageSerializer(messages, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=500)
