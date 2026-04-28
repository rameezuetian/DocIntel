import os, json, uuid
from datetime import datetime
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from .authentication import generate_token
from .models import Document, ChatSession, Message, UsageStats
from .gemini_rag import get_gemini_answer


def get_or_create_usage(user):
    usage, _ = UsageStats.objects.get_or_create(user=user)
    return usage


# ─── Auth ────────────────────────────────────────────────────────────────────
class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        data = request.data
        username = data.get('username', '').strip()
        email = data.get('email', '').strip()
        password = data.get('password', '')
        if not username or not email or not password:
            return Response({'error': 'All fields required'}, status=400)
        if User.objects.filter(username=username).exists():
            return Response({'error': 'Username already taken'}, status=400)
        if User.objects.filter(email=email).exists():
            return Response({'error': 'Email already registered'}, status=400)
        user = User.objects.create_user(username=username, email=email, password=password)
        UsageStats.objects.create(user=user)
        token = generate_token(user)
        return Response({'token': token, 'user': {'id': user.id, 'username': user.username, 'email': user.email}}, status=201)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username', '')
        password = request.data.get('password', '')
        user = authenticate(username=username, password=password)
        if not user:
            return Response({'error': 'Invalid credentials'}, status=401)
        token = generate_token(user)
        return Response({'token': token, 'user': {'id': user.id, 'username': user.username, 'email': user.email}})


class ProfileView(APIView):
    def get(self, request):
        user = request.user
        usage = get_or_create_usage(user)
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'date_joined': user.date_joined,
            'usage': {
                'total_queries': usage.total_queries,
                'total_documents': usage.total_documents,
                'total_sessions': usage.total_sessions,
                'queries_this_month': usage.queries_this_month,
            }
        })


# ─── Documents ───────────────────────────────────────────────────────────────
class DocumentListView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request):
        docs = Document.objects.filter(user=request.user)
        data = [{
            'id': str(d.id), 'title': d.title,
            'file_size': d.file_size, 'page_count': d.page_count,
            'status': d.status, 'chunk_count': d.chunk_count,
            'uploaded_at': d.uploaded_at,
        } for d in docs]
        return Response(data)

    def post(self, request):
        file = request.FILES.get('file')
        if not file:
            return Response({'error': 'No file uploaded'}, status=400)
        if not file.name.lower().endswith('.pdf'):
            return Response({'error': 'Only PDF files are supported'}, status=400)

        title = request.data.get('title', file.name)
        doc = Document.objects.create(
            user=request.user,
            title=title,
            file=file,
            file_size=file.size,
            status='processing',
        )
        # Simulate processing
        try:
            import PyPDF2
            file.seek(0)
            reader = PyPDF2.PdfReader(file)
            page_count = len(reader.pages)
            text_chunks = []
            for page in reader.pages:
                text = page.extract_text() or ''
                if text.strip():
                    chunks = [text[i:i+500] for i in range(0, len(text), 500)]
                    text_chunks.extend(chunks)
            doc.page_count = page_count
            doc.chunk_count = len(text_chunks)
            doc.status = 'ready'
            doc.processed_at = datetime.now()
        except Exception as e:
            doc.status = 'failed'
        doc.save()

        usage = get_or_create_usage(request.user)
        usage.total_documents += 1
        usage.save()

        return Response({
            'id': str(doc.id), 'title': doc.title,
            'file_size': doc.file_size, 'page_count': doc.page_count,
            'status': doc.status, 'chunk_count': doc.chunk_count,
            'uploaded_at': doc.uploaded_at,
        }, status=201)


class DocumentDetailView(APIView):
    def delete(self, request, doc_id):
        try:
            doc = Document.objects.get(id=doc_id, user=request.user)
            doc.file.delete()
            doc.delete()
            return Response({'message': 'Deleted'})
        except Document.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)


# ─── Chat ─────────────────────────────────────────────────────────────────────
class SessionListView(APIView):
    def get(self, request):
        sessions = ChatSession.objects.filter(user=request.user)
        data = [{
            'id': str(s.id), 'title': s.title,
            'created_at': s.created_at, 'updated_at': s.updated_at,
            'message_count': s.messages.count(),
            'document_ids': [str(d.id) for d in s.documents.all()],
        } for s in sessions]
        return Response(data)

    def post(self, request):
        title = request.data.get('title', 'New Chat')
        doc_ids = request.data.get('document_ids', [])
        session = ChatSession.objects.create(user=request.user, title=title)
        if doc_ids:
            docs = Document.objects.filter(id__in=doc_ids, user=request.user)
            session.documents.set(docs)
        usage = get_or_create_usage(request.user)
        usage.total_sessions += 1
        usage.save()
        return Response({'id': str(session.id), 'title': session.title, 'created_at': session.created_at}, status=201)


class SessionDetailView(APIView):
    def get(self, request, session_id):
        try:
            session = ChatSession.objects.get(id=session_id, user=request.user)
            messages = [{
                'id': str(m.id), 'role': m.role,
                'content': m.content, 'citations': m.citations,
                'created_at': m.created_at,
            } for m in session.messages.all()]
            return Response({
                'id': str(session.id), 'title': session.title,
                'messages': messages,
                'document_ids': [str(d.id) for d in session.documents.all()],
            })
        except ChatSession.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)

    def delete(self, request, session_id):
        try:
            session = ChatSession.objects.get(id=session_id, user=request.user)
            session.delete()
            return Response({'message': 'Deleted'})
        except ChatSession.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)


class QueryView(APIView):
    def post(self, request, session_id):
        try:
            session = ChatSession.objects.get(id=session_id, user=request.user)
        except ChatSession.DoesNotExist:
            return Response({'error': 'Session not found'}, status=404)

        question = request.data.get('question', '').strip()
        if not question:
            return Response({'error': 'Question is required'}, status=400)

        # Save user message
        Message.objects.create(session=session, role='user', content=question)

        # Gather document context
        docs = session.documents.filter(status='ready')
        context_parts = []
        citations = []

        for doc in docs:
            try:
                import PyPDF2
                with open(doc.file.path, 'rb') as f:
                    reader = PyPDF2.PdfReader(f)
                    for i, page in enumerate(reader.pages[:5]):
                        text = page.extract_text() or ''
                        if text.strip():
                            context_parts.append(f"[{doc.title}, Page {i+1}]: {text[:400]}")
                            citations.append({'document': doc.title, 'page': i+1, 'doc_id': str(doc.id)})
            except:
                pass

        context_chunks = context_parts[:8]
        citations = citations[:8]

        # Generate answer using Gemini
        answer = get_gemini_answer(question, context_chunks, citations)

        # Auto-update session title
        if session.messages.count() <= 2:
            session.title = question[:50] + ('...' if len(question) > 50 else '')
            session.save()

        ai_msg = Message.objects.create(session=session, role='assistant', content=answer, citations=citations[:5])

        usage = get_or_create_usage(request.user)
        usage.total_queries += 1
        usage.queries_this_month += 1
        usage.save()

        return Response({
            'id': str(ai_msg.id),
            'role': 'assistant',
            'content': answer,
            'citations': citations[:5],
            'created_at': ai_msg.created_at,
        })


class StatsView(APIView):
    def get(self, request):
        usage = get_or_create_usage(request.user)
        doc_count = Document.objects.filter(user=request.user).count()
        ready_docs = Document.objects.filter(user=request.user, status='ready').count()
        session_count = ChatSession.objects.filter(user=request.user).count()
        return Response({
            'total_documents': doc_count,
            'ready_documents': ready_docs,
            'total_sessions': session_count,
            'total_queries': usage.total_queries,
            'queries_this_month': usage.queries_this_month,
        })
